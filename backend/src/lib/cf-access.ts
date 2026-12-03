import { createPublicKey, verify as verifySignature, type JsonWebKey, type KeyObject } from "node:crypto"
import type { MedusaNextFunction, MedusaRequest, MedusaResponse } from "@medusajs/framework/http"

/**
 * Cloudflare Access check for every staff route (/admin, /auth/user, /auth/session, /rbac).
 *
 * nginx already refuses admin requests that arrive without the
 * Cf-Access-Jwt-Assertion header, but it cannot check that the header is real.
 * Authenticated Origin Pulls with Cloudflare's shared certificate proves only
 * that a request came through *some* Cloudflare account, and anyone can point
 * their own Cloudflare zone at our server and add a made-up header. So the
 * backend checks the token's signature against our Access team's public keys,
 * and that it was issued for our admin application (the AUD tag).
 *
 * Settings (backend.env):
 *   CF_ACCESS_TEAM_DOMAIN  e.g. richandrare.cloudflareaccess.com
 *   CF_ACCESS_AUD          Application Audience (AUD) tag of the admin app; several may be comma-separated
 * Staff routes stay closed until both are set, on every server except a
 * developer's computer (NODE_ENV=development) and the test runner (NODE_ENV=test).
 * That includes the test server (NODE_ENV=staging), which anyone on the internet can
 * reach if they find its address. CF_ACCESS_DISABLED=true opens the routes on purpose.
 */

// The only places where staff routes may run without Cloudflare Access.
const LOCAL_ENVS = new Set(["development", "test"])

export type AccessConfig = { team: string; aud: string[] }

export function accessConfig(env: NodeJS.ProcessEnv = process.env): AccessConfig | null {
  const team = (env.CF_ACCESS_TEAM_DOMAIN || "").trim().replace(/^https?:\/\//, "").replace(/\/.*$/, "").toLowerCase()
  const aud = (env.CF_ACCESS_AUD || "").split(",").map((s) => s.trim()).filter(Boolean)
  if (!team || !aud.length) return null
  if (!/^[a-z0-9-]+\.cloudflareaccess\.com$/.test(team)) {
    throw new Error("CF_ACCESS_TEAM_DOMAIN must look like <team>.cloudflareaccess.com")
  }
  return { team, aud }
}

type Jwk = JsonWebKey & { kid?: string }
type KeySource = (team: string, force: boolean) => Promise<Jwk[]>

const MAX_SKEW_S = 60

function b64json(part: string): any {
  return JSON.parse(Buffer.from(part, "base64url").toString("utf8"))
}

/** Checks a Cloudflare Access token. Returns the signed-in email, or throws with the reason. */
export async function verifyAccessToken(
  token: string,
  cfg: AccessConfig,
  keys: KeySource,
  now: number = Date.now()
): Promise<{ email?: string }> {
  const parts = token.split(".")
  if (parts.length !== 3 || parts.some((p) => !/^[A-Za-z0-9_-]+$/.test(p))) throw new Error("malformed token")
  const header = b64json(parts[0])
  const claims = b64json(parts[1])
  if (header.alg !== "RS256") throw new Error("unexpected algorithm")

  let jwks = await keys(cfg.team, false)
  let jwk = jwks.find((k) => k.kid === header.kid)
  if (!jwk) {
    // Cloudflare rotates keys; fetch again once before giving up.
    jwks = await keys(cfg.team, true)
    jwk = jwks.find((k) => k.kid === header.kid)
  }
  if (!jwk) throw new Error("unknown signing key")
  let key: KeyObject
  try {
    key = createPublicKey({ key: jwk, format: "jwk" })
  } catch {
    throw new Error("bad signing key")
  }
  const ok = verifySignature("RSA-SHA256", Buffer.from(`${parts[0]}.${parts[1]}`), key, Buffer.from(parts[2], "base64url"))
  if (!ok) throw new Error("bad signature")

  const t = Math.floor(now / 1000)
  if (claims.iss !== `https://${cfg.team}`) throw new Error("wrong issuer")
  const aud: string[] = Array.isArray(claims.aud) ? claims.aud : [claims.aud]
  if (!aud.some((a) => cfg.aud.includes(a))) throw new Error("wrong application")
  if (typeof claims.exp !== "number" || claims.exp < t - MAX_SKEW_S) throw new Error("expired")
  if (typeof claims.nbf === "number" && claims.nbf > t + MAX_SKEW_S) throw new Error("not yet valid")
  return { email: typeof claims.email === "string" ? claims.email : undefined }
}

const cache = new Map<string, { keys: Jwk[]; at: number }>()
const KEYS_TTL = 60 * 60_000
const MIN_REFETCH = 60_000

/** Cloudflare's public keys for the team, kept for an hour. */
export const fetchAccessKeys: KeySource = async (team, force) => {
  const hit = cache.get(team)
  const age = hit ? Date.now() - hit.at : Infinity
  if (hit && (age < KEYS_TTL) && (!force || age < MIN_REFETCH)) return hit.keys
  const res = await fetch(`https://${team}/cdn-cgi/access/certs`, { signal: AbortSignal.timeout(5000) })
  if (!res.ok) throw new Error(`Access keys request failed (${res.status})`)
  const body = (await res.json()) as { keys?: Jwk[] }
  const keys = Array.isArray(body.keys) ? body.keys : []
  cache.set(team, { keys, at: Date.now() })
  return keys
}

export function requireCloudflareAccess(
  opts: { env?: NodeJS.ProcessEnv; keys?: KeySource } = {}
) {
  return async (req: MedusaRequest, res: MedusaResponse, next: MedusaNextFunction) => {
    const env = opts.env ?? process.env
    let cfg: AccessConfig | null
    try {
      cfg = accessConfig(env)
    } catch (e) {
      return res.status(503).json({ type: "unavailable", message: (e as Error).message })
    }
    if (!cfg) {
      if (LOCAL_ENVS.has(env.NODE_ENV ?? "") || env.CF_ACCESS_DISABLED === "true") return next()
      return res.status(503).json({
        type: "unavailable",
        message: "Staff sign-in is closed until Cloudflare Access is set up (CF_ACCESS_TEAM_DOMAIN and CF_ACCESS_AUD).",
      })
    }
    const token = req.headers["cf-access-jwt-assertion"]
    if (typeof token !== "string" || !token) {
      return res.status(403).json({ type: "not_allowed", message: "Please sign in through Cloudflare Access." })
    }
    try {
      await verifyAccessToken(token, cfg, opts.keys ?? fetchAccessKeys)
    } catch {
      return res.status(403).json({ type: "not_allowed", message: "Please sign in through Cloudflare Access." })
    }
    next()
  }
}
