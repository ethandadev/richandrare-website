import type { MedusaNextFunction, MedusaRequest, MedusaResponse } from "@medusajs/framework/http"

type Bucket = { count: number; resetAt: number }
const buckets = new Map<string, Bucket>()

/** Behind Cloudflare the visitor's address is in CF-Connecting-IP. */
export function clientIp(req: MedusaRequest): string {
  const cf = req.headers["cf-connecting-ip"]
  if (typeof cf === "string" && cf) return cf
  return req.socket?.remoteAddress || "unknown"
}

/**
 * Small fixed-window limiter, kept in memory. Cloudflare rate-limiting rules
 * sit in front of this in production; this is the second line.
 */
export function rateLimit(name: string, max: number, windowMs: number) {
  return (req: MedusaRequest, res: MedusaResponse, next: MedusaNextFunction) => {
    const key = `${name}:${clientIp(req)}`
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
