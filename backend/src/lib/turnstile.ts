/**
 * Cloudflare Turnstile check for public forms. When no secret is configured
 * (local development) the check is skipped; production must set TURNSTILE_SECRET_KEY.
 */
export async function verifyTurnstile(token: string | null | undefined, ip?: string): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY
  if (!secret) return process.env.NODE_ENV !== "production"
  if (!token) return false
  const body = new URLSearchParams({ secret, response: token })
  if (ip) body.set("remoteip", ip)
  try {
    const r = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body })
    const data = (await r.json()) as { success?: boolean }
    return !!data.success
  } catch {
    return false
  }
}
