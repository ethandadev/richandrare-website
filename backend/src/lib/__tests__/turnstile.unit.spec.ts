import { requireTurnstile, verifyTurnstile } from "../turnstile"

const env = process.env as Record<string, string | undefined>
const saved = { secret: env.TURNSTILE_SECRET_KEY, node: env.NODE_ENV }
const realFetch = global.fetch

afterEach(() => {
  env.TURNSTILE_SECRET_KEY = saved.secret
  env.NODE_ENV = saved.node
  global.fetch = realFetch
})

const answer = (body: unknown, ok = true) => {
  const f = jest.fn().mockResolvedValue({ ok, json: async () => body })
  global.fetch = f as unknown as typeof fetch
  return f
}

describe("turnstile", () => {
  it("skips the check only in development and tests when no secret is set", async () => {
    delete env.TURNSTILE_SECRET_KEY
    for (const [mode, expected] of [["development", true], ["test", true], ["production", false], ["staging", false]] as const) {
      env.NODE_ENV = mode
      expect(await verifyTurnstile(undefined)).toBe(expected)
    }
  })

  it("refuses a missing, oversized or unconfirmed token", async () => {
    env.TURNSTILE_SECRET_KEY = "secret"
    const f = answer({ success: false })
    expect(await verifyTurnstile(undefined)).toBe(false)
    expect(await verifyTurnstile("x".repeat(2049))).toBe(false)
    expect(f).not.toHaveBeenCalled()
    expect(await verifyTurnstile("token")).toBe(false)
  })

  it("accepts a token Cloudflare confirms and sends the secret and address", async () => {
    env.TURNSTILE_SECRET_KEY = "secret"
    const f = answer({ success: true })
    expect(await verifyTurnstile("token", "203.0.113.9")).toBe(true)
    const body = f.mock.calls[0][1].body as URLSearchParams
    expect(body.get("secret")).toBe("secret")
    expect(body.get("response")).toBe("token")
    expect(body.get("remoteip")).toBe("203.0.113.9")
  })

  it("fails closed when Cloudflare is unreachable or answers badly", async () => {
    env.TURNSTILE_SECRET_KEY = "secret"
    global.fetch = jest.fn().mockRejectedValue(new Error("down")) as unknown as typeof fetch
    expect(await verifyTurnstile("token")).toBe(false)
    answer({ success: true }, false)
    expect(await verifyTurnstile("token")).toBe(false)
  })

  it("middleware answers 403 captcha_failed without a good token, and passes with one", async () => {
    env.TURNSTILE_SECRET_KEY = "secret"
    const mw = requireTurnstile()
    const run = async (headers: Record<string, string>) => {
      let status = 200, json: any, passed = false
      const res: any = { status(c: number) { status = c; return { json(b: unknown) { json = b } } } }
      await mw({ headers, socket: { remoteAddress: "1.1.1.1" } } as any, res, () => { passed = true })
      return { status, json, passed }
    }
    answer({ success: false })
    expect(await run({})).toMatchObject({ status: 403, json: { type: "captcha_failed" }, passed: false })
    answer({ success: true })
    expect(await run({ "x-turnstile-token": "good" })).toMatchObject({ passed: true })
  })
})
