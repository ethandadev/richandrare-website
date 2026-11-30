/**
 * Start-up checks on secrets. The server refuses to start rather than run with
 * a setting that would let someone sign in as staff or take orders unpaid.
 */
import { isSingleEmail } from "./email/escape"

const DEV_ENVS = new Set(["development", "test"])
const DEV_FALLBACK = { JWT_SECRET: "dev-only-jwt-secret", COOKIE_SECRET: "dev-only-cookie-secret" } as const

export function secretOrFail(name: keyof typeof DEV_FALLBACK, env: NodeJS.ProcessEnv = process.env): string {
  const v = env[name]
  const nodeEnv = env.NODE_ENV || "development"
  if (DEV_ENVS.has(nodeEnv)) return v || DEV_FALLBACK[name]
  // Anywhere else (production, staging, or NODE_ENV forgotten on the server) a real secret is required.
  if (!v || v.length < 32 || v === DEV_FALLBACK[name]) {
    throw new Error(`${name} must be set to a random value of at least 32 characters (NODE_ENV=${nodeEnv}).`)
  }
  return v
}

export function checkStripe(env: NodeJS.ProcessEnv = process.env) {
  const key = env.STRIPE_API_KEY
  if (!key) return
  const isProd = env.NODE_ENV === "production"
  if (/^(sk|rk)_live_/.test(key) && env.STRIPE_LIVE_APPROVED !== "true") {
    throw new Error("A live Stripe key is set but STRIPE_LIVE_APPROVED is not true. Use test keys until launch is approved.")
  }
  if (isProd && !/^whsec_.{10,}/.test(env.STRIPE_WEBHOOK_SECRET || "")) {
    throw new Error("STRIPE_WEBHOOK_SECRET must be set in production, or paid orders stay pending.")
  }
}

/** The live shop must be able to send order confirmations and password resets. */
export function checkEmail(env: NodeJS.ProcessEnv = process.env) {
  if (env.NODE_ENV !== "production") return
  if (!env.RESEND_API_KEY || !env.EMAIL_FROM) {
    throw new Error("RESEND_API_KEY and EMAIL_FROM must be set in production, or customers get no order confirmations or password resets.")
  }
  if (!/^https:\/\//.test(env.STOREFRONT_URL || "")) {
    throw new Error("STOREFRONT_URL must be the shop's https address in production; email links point there.")
  }
  const staff = (env.STAFF_NOTIFY_EMAIL || "").split(/[,;]/).map((x) => x.trim()).filter(Boolean)
  const bad = staff.filter((x) => !isSingleEmail(x))
  if (bad.length) throw new Error(`STAFF_NOTIFY_EMAIL has ${bad.length} entr${bad.length === 1 ? "y" : "ies"} that are not plain email addresses.`)
}
