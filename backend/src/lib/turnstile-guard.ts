import type { MedusaNextFunction, MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { clientIp } from "./rate-limit"
import { verifyTurnstile } from "./turnstile"

/**
 * Middleware for public forms that start a sign-in, a sign-up or a password reset: the request must carry a
 * Cloudflare Turnstile token (`turnstile_token` in the body) that Cloudflare confirms. The token is taken out
 * of the body so no later handler sees it. Without a secret the check is skipped in development and refuses
 * everything in production (see verifyTurnstile).
 */
export function requireTurnstile() {
  return async (req: MedusaRequest, res: MedusaResponse, next: MedusaNextFunction) => {
    const body = (req.body && typeof req.body === "object" ? req.body : {}) as Record<string, unknown>
    const token = typeof body.turnstile_token === "string" ? body.turnstile_token.slice(0, 4096) : null
    delete body.turnstile_token
    const ok = await verifyTurnstile(token, clientIp(req))
    if (!ok) return res.status(400).json({ type: "captcha_failed", message: "Please complete the check and try again." })
    next()
  }
}
