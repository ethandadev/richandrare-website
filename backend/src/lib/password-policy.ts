import { createHash } from "node:crypto"
import type { MedusaNextFunction, MedusaRequest, MedusaResponse } from "@medusajs/framework/http"

export const MIN_PASSWORD = 10

/**
 * True if the password appears in the Have I Been Pwned breach list. Only the first five
 * characters of its SHA-1 hash leave the server (k-anonymity), never the password.
 * If the service cannot be reached the password is accepted, so sign-up never stops on it.
 */
export async function isBreachedPassword(password: string, doFetch: typeof fetch = fetch): Promise<boolean> {
  try {
    const hash = createHash("sha1").update(password).digest("hex").toUpperCase()
    const res = await doFetch(`https://api.pwnedpasswords.com/range/${hash.slice(0, 5)}`, {
      headers: { "Add-Padding": "true", "User-Agent": "shop-password-check" },
      signal: AbortSignal.timeout(2500),
    })
    if (!res.ok) return false
    const suffix = hash.slice(5)
    for (const line of (await res.text()).split("\n")) {
      const [s, count] = line.trim().split(":")
      if (s === suffix && Number(count) > 0) return true
    }
    return false
  } catch {
    return false
  }
}

/** Length and breach check for a new password in the request body. */
export async function checkNewPassword(password: unknown, doFetch: typeof fetch = fetch): Promise<"ok" | "short" | "breached"> {
  if (typeof password !== "string" || password.length < MIN_PASSWORD || password.length > 200) return "short"
  return (await isBreachedPassword(password, doFetch)) ? "breached" : "ok"
}

/** Middleware for routes that set a password: refuses short and breached ones before Medusa stores them. */
export async function requireStrongPassword(req: MedusaRequest, res: MedusaResponse, next: MedusaNextFunction) {
  const verdict = await checkNewPassword((req.body as any)?.password)
  if (verdict === "ok") return next()
  return res.status(400).json({
    type: verdict === "breached" ? "password_breached" : "password_short",
    message: verdict === "breached" ? "This password has appeared in a data breach. Please choose another." : `Use at least ${MIN_PASSWORD} characters.`,
  })
}
