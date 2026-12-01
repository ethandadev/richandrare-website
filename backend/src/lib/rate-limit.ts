import type { MedusaNextFunction, MedusaRequest, MedusaResponse } from "@medusajs/framework/http"

type Bucket = { count: number; resetAt: number }
const buckets = new Map<string, Bucket>()

/**
 * Upper limit on counters kept in memory. Each made-up email address in a
 * sign-in or reset request makes a counter, so without a cap a flood of them
 * would grow memory without end, and sweeping a huge map on every request
 * would eat the CPU. Past the cap, expired counters are swept at most once a
 * second, then the oldest counters are dropped (a Map keeps insertion order).
 */
const MAX_KEYS = 50_000
let lastSweep = 0

function trim(now: number) {
  if (buckets.size <= MAX_KEYS) return
  if (now - lastSweep > 1000) {
    lastSweep = now
    for (const [k, v] of buckets) if (v.resetAt <= now) buckets.delete(k)
  }
  const it = buckets.keys()
  while (buckets.size > MAX_KEYS) buckets.delete(it.next().value as string)
}

/** For tests: how many counters are held. */
export function rateLimitKeyCount() {
  return buckets.size
}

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
 * One IPv6 visitor usually holds a whole /64 (18 billion billion addresses), so
 * counting single IPv6 addresses lets one person rotate past every limit.
 * IPv6 is counted per /64; IPv4 (also when written as ::ffff:1.2.3.4) per address.
 */
export function rateKey(ip: string): string {
  const v = ip.trim().toLowerCase().replace(/^\[|\]$/g, "").split("%")[0]
  const mapped = v.match(/^::ffff:(\d{1,3}(?:\.\d{1,3}){3})$/)
  if (mapped) return mapped[1]
  if (!v.includes(":")) return v
  const [head, tail = ""] = v.split("::")
  const left = head ? head.split(":") : []
  const right = v.includes("::") ? (tail ? tail.split(":") : []) : []
  const groups = v.includes("::") ? [...left, ...Array(Math.max(0, 8 - left.length - right.length)).fill("0"), ...right] : left
  if (groups.length !== 8 || groups.some((g) => !/^[0-9a-f]{1,4}$/.test(g))) return v
  return groups.slice(0, 4).map((g) => g.replace(/^0+(?=.)/, "")).join(":") + "::/64"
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
    const key = email ? `${name}:${email}` : `${name}:${rateKey(clientIp(req))}`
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
    trim(now)
    next()
  }
}
