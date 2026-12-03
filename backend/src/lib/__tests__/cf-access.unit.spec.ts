import { generateKeyPairSync, sign } from "node:crypto"
import { accessConfig, requireCloudflareAccess, verifyAccessToken } from "../cf-access"

const team = "richandrare.cloudflareaccess.com"
const AUD = "aud-admin-1234"
const cfg = { team, aud: [AUD] }

const ours = generateKeyPairSync("rsa", { modulusLength: 2048 })
const stranger = generateKeyPairSync("rsa", { modulusLength: 2048 })
const jwk = { ...(ours.publicKey.export({ format: "jwk" }) as any), kid: "k1" }
const keys = async () => [jwk]

const now = Date.now()
const t = Math.floor(now / 1000)

function token(claims: Record<string, unknown>, opts: { key?: any; kid?: string; alg?: string } = {}) {
  const header = Buffer.from(JSON.stringify({ alg: opts.alg ?? "RS256", kid: opts.kid ?? "k1", typ: "JWT" })).toString("base64url")
  const body = Buffer.from(JSON.stringify(claims)).toString("base64url")
  const sig = sign("RSA-SHA256", Buffer.from(`${header}.${body}`), opts.key ?? ours.privateKey).toString("base64url")
  return `${header}.${body}.${sig}`
}

const good = { iss: `https://${team}`, aud: [AUD], exp: t + 600, iat: t, email: "elsa@richandrare.com" }

describe("Cloudflare Access token check", () => {
  it("accepts a token Cloudflare signed for the admin app", async () => {
    await expect(verifyAccessToken(token(good), cfg, keys, now)).resolves.toEqual({ email: "elsa@richandrare.com" })
  })

  it("refuses a token signed by anyone else", async () => {
    await expect(verifyAccessToken(token(good, { key: stranger.privateKey }), cfg, keys, now)).rejects.toThrow(/signature/)
  })

  it("refuses a made-up header, as sent through someone else's Cloudflare zone", async () => {
    await expect(verifyAccessToken("anything", cfg, keys, now)).rejects.toThrow()
    await expect(verifyAccessToken("a.b.c", cfg, keys, now)).rejects.toThrow()
  })

  it("refuses a token for another Access application or team", async () => {
    await expect(verifyAccessToken(token({ ...good, aud: ["other-app"] }), cfg, keys, now)).rejects.toThrow(/application/)
    await expect(verifyAccessToken(token({ ...good, iss: "https://evil.cloudflareaccess.com" }), cfg, keys, now)).rejects.toThrow(/issuer/)
  })

  it("refuses an expired token", async () => {
    await expect(verifyAccessToken(token({ ...good, exp: t - 3600 }), cfg, keys, now)).rejects.toThrow(/expired/)
  })

  it("refuses unsigned and HMAC tokens", async () => {
    await expect(verifyAccessToken(token(good, { alg: "none" }), cfg, keys, now)).rejects.toThrow(/algorithm/)
    await expect(verifyAccessToken(token(good, { alg: "HS256" }), cfg, keys, now)).rejects.toThrow(/algorithm/)
  })

  it("fetches the keys again once when Cloudflare has rotated them", async () => {
    let calls = 0
    const rotating = async (_: string, force: boolean) => {
      calls++
      return force ? [jwk] : []
    }
    await expect(verifyAccessToken(token(good), cfg, rotating, now)).resolves.toBeTruthy()
    expect(calls).toBe(2)
  })
})

describe("Cloudflare Access settings", () => {
  it("reads the team domain with or without https://", () => {
    expect(accessConfig({ CF_ACCESS_TEAM_DOMAIN: `https://${team}/`, CF_ACCESS_AUD: "a, b" })).toEqual({ team, aud: ["a", "b"] })
    expect(accessConfig({})).toBeNull()
    expect(() => accessConfig({ CF_ACCESS_TEAM_DOMAIN: "evil.example.com", CF_ACCESS_AUD: "a" })).toThrow()
  })
})

describe("Cloudflare Access middleware", () => {
  const run = async (env: NodeJS.ProcessEnv, headers: Record<string, string> = {}) => {
    let status = 0
    let passed = false
    const res: any = { status(c: number) { status = c; return { json() {} } } }
    await requireCloudflareAccess({ env, keys })({ headers } as any, res, () => { passed = true })
    return passed ? "next" : status
  }
  const live = { NODE_ENV: "production", CF_ACCESS_TEAM_DOMAIN: team, CF_ACCESS_AUD: AUD }

  it("lets a signed-in staff member through on the live server", async () => {
    expect(await run(live, { "cf-access-jwt-assertion": token(good) })).toBe("next")
  })

  it("refuses a missing or forged header", async () => {
    expect(await run(live)).toBe(403)
    expect(await run(live, { "cf-access-jwt-assertion": token(good, { key: stranger.privateKey }) })).toBe(403)
  })

  it("keeps staff routes closed on the live server until Access is set up", async () => {
    expect(await run({ NODE_ENV: "production" })).toBe(503)
    expect(await run({ NODE_ENV: "production", CF_ACCESS_DISABLED: "true" })).toBe("next")
  })

  it("keeps staff routes closed on the test server until Access is set up", async () => {
    expect(await run({ NODE_ENV: "staging" })).toBe(503)
    expect(await run({ NODE_ENV: "staging", CF_ACCESS_TEAM_DOMAIN: team })).toBe(503)
    expect(await run({ NODE_ENV: "staging", CF_ACCESS_AUD: AUD })).toBe(503)
    expect(await run({ NODE_ENV: "staging", CF_ACCESS_DISABLED: "true" })).toBe("next")
  })

  it("checks the token on the test server once Access is set up", async () => {
    const staging = { ...live, NODE_ENV: "staging" }
    expect(await run(staging, { "cf-access-jwt-assertion": token(good) })).toBe("next")
    expect(await run(staging)).toBe(403)
    expect(await run(staging, { "cf-access-jwt-assertion": "made-up" })).toBe(403)
    expect(await run(staging, { "cf-access-jwt-assertion": token(good, { key: stranger.privateKey }) })).toBe(403)
  })

  it("closes the routes for any other or missing environment name", async () => {
    expect(await run({ NODE_ENV: "preview" })).toBe(503)
    expect(await run({ NODE_ENV: "Production" })).toBe(503)
    expect(await run({ NODE_ENV: "" })).toBe(503)
    expect(await run({})).toBe(503)
  })

  it("stays out of the way in development and tests", async () => {
    expect(await run({ NODE_ENV: "development" })).toBe("next")
    expect(await run({ NODE_ENV: "test" })).toBe("next")
  })
})
