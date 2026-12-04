import type { MedusaNextFunction, MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { clientIp } from "./rate-limit"

const SITEVERIFY = "https://challenges.cloudflare.com/turnstile/v0/siteverify"

/** Header the storefront server sends with the visitor's Turnstile token. */
export const TURNSTILE_HEADER = "x-turnstile-token"

/**
 * Only a developer's machine or the test runner may skip the check. Every other
 * setting (production, the staging test site) refuses until TURNSTILE_SECRET_KEY is set.
 */
function maySkip(): boolean {
  return process.env.NODE_ENV === "development" || process.env.NODE_ENV === "test"
}

/**
 * Asks Cloudflare whether the token came from a real, passed check. A missing or
 * unreadable answer counts as a failed check.
 */
export async function verifyTurnstile(token: string | null | undefined, ip?: string): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY
  if (!secret) return maySkip()
  // Cloudflare tokens are at most 2048 characters.
  if (!token || token.length > 2048) return false
  const body = new URLSearchParams({ secret, response: token })
  if (ip && ip !== "unknown") body.set("remoteip", ip)
  try {
    const r = await fetch(SITEVERIFY, { method: "POST", body, signal: AbortSignal.timeout(5000) })
    if (!r.ok) return false
    const data = (await r.json()) as { success?: boolean }
    return data.success === true
  } catch {
    return false
  }
}

/**
 * Middleware for routes the storefront server calls on a visitor's behalf
 * (sign-in, password reset, sign-up, starting a payment). Put it after the rate limit
 * so refused requests do not use up tokens.
 */
export function requireTurnstile() {
  return async (req: MedusaRequest, res: MedusaResponse, next: MedusaNextFunction) => {
    const header = req.headers[TURNSTILE_HEADER]
    const token = typeof header === "string" ? header : null
    if (!(await verifyTurnstile(token, clientIp(req)))) {
      return res.status(403).json({ type: "captcha_failed", message: "Please complete the check and try again." })
    }
    next()
  }
}
