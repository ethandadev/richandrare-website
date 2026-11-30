import type { MedusaNextFunction, MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { Modules } from "@medusajs/framework/utils"

/**
 * Customer sign-in tokens are signed tokens that stay valid until they expire
 * (one day). Signing out deletes the cookie, and also records the time on the
 * customer, so a copy of the token taken before then is refused afterwards.
 */
export const SIGNED_OUT_KEY = "signed_out_at"

const cache = new Map<string, { at: number; value: number }>()
const TTL = 30_000

/** The `iat` (issued at, seconds) of a bearer token Medusa has already verified. */
export function issuedAt(authorization: string | undefined): number | null {
  const token = authorization?.match(/^Bearer\s+(\S+)$/i)?.[1]
  if (!token) return null
  try {
    const payload = JSON.parse(Buffer.from(token.split(".")[1] ?? "", "base64url").toString("utf8"))
    return typeof payload.iat === "number" ? payload.iat : null
  } catch {
    return null
  }
}

/**
 * True when the token was issued before the second of the last sign-out.
 * Tokens carry whole seconds, so one made in that same second is kept rather
 * than signing out someone who signed straight back in.
 */
export function isRevoked(iatSeconds: number | null, signedOutAtMs: number | null | undefined): boolean {
  if (!signedOutAtMs) return false
  if (iatSeconds === null) return true
  return iatSeconds < Math.floor(signedOutAtMs / 1000)
}

export function forgetSignOut(customerId: string) {
  cache.delete(customerId)
}

async function signedOutAt(req: MedusaRequest, customerId: string): Promise<number | null> {
  const hit = cache.get(customerId)
  if (hit && Date.now() - hit.at < TTL) return hit.value || null
  const customers = req.scope.resolve(Modules.CUSTOMER)
  const c = await customers.retrieveCustomer(customerId, { select: ["id", "metadata"] }).catch(() => null)
  const raw = (c?.metadata as Record<string, unknown> | null)?.[SIGNED_OUT_KEY]
  const value = typeof raw === "string" ? Date.parse(raw) || 0 : 0
  cache.set(customerId, { at: Date.now(), value })
  return value || null
}

/** Runs after authenticate("customer", ...). Refuses tokens from before the last sign-out. */
export async function refuseSignedOutTokens(req: MedusaRequest, res: MedusaResponse, next: MedusaNextFunction) {
  const auth = (req as any).auth_context as { actor_id?: string; actor_type?: string } | undefined
  if (auth?.actor_type !== "customer" || !auth.actor_id) return next()
  const header = req.headers.authorization
  // Session cookies are ended on the server by Medusa itself; only bearer tokens need this.
  if (!header) return next()
  if (isRevoked(issuedAt(header), await signedOutAt(req, auth.actor_id))) {
    return res.status(401).json({ type: "unauthorized", message: "Please sign in again." })
  }
  next()
}
