import type { MedusaNextFunction, MedusaRequest, MedusaResponse } from "@medusajs/framework/http"

type Bucket = { count: number; resetAt: number }
const buckets = new Map<string, Bucket>()

/**
 * Behind Cloudflare the visitor's address is in CF-Connecting-IP. Anyone who
 * reaches the server directly can set that header to anything, so it is only
 * trusted when TRUST_CLOUDFLARE=true, which must go with a firewall that lets
 * only Cloudflare's addresses reach the server.
 */
export function clientIp(req: MedusaRequest): string {
  if (process.env.TRUST_CLOUDFLARE === "true") {
    const cf = req.headers["cf-connecting-ip"]
    if (typeof cf === "string" && cf) return cf
  }
  return req.socket?.remoteAddress || "unknown"
}

/**
 * Small fixed-window limiter, kept in memory. Cloudflare rate-limiting rules
 * sit in front of this in production; this is the second line.
 */
export function rateLimit(name: string, max: number, windowMs: number, opts: { perEmail?: boolean } = {}) {
  return (req: MedusaRequest, res: MedusaResponse, next: MedusaNextFunction) => {
    // Sign-in goes through the storefront server, so many shoppers can share one
    // address. Counting per email address as well stops one bad password run
    // from locking everyone else out, while still capping guesses on any account.
    // Sign-in sends the address as `email`, password reset sends it as `identifier`.
    const body = (req.body ?? {}) as Record<string, unknown>
    const email = opts.perEmail ? String(body.email ?? body.identifier ?? "").trim().toLowerCase().slice(0, 200) : ""
    const key = email ? `${name}:${email}` : `${name}:${clientIp(req)}`
    const now = Date.now()
    let b = buckets.get(key)
    if (!b || b.resetAt <= now) {
      b = { count: 0, resetAt: now + windowMs }
      buckets.set(key, b)
    }
    b.count++
    if (b.count > max) {
      res.setHeader("Retry-After", Math.ceil((b.resetAt - now) / 1000).toString())
      return res.status(429).json({ type: "too_many_requests", message: "Too many attempts. Please wait a few minutes and try again." })
    }
    if (buckets.size > 50_000) {
      for (const [k, v] of buckets) if (v.resetAt <= now) buckets.delete(k)
    }
    next()
  }
}
