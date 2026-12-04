"use server"

import { revalidatePath } from "next/cache"
import { headers } from "next/headers"
import { medusa, MedusaError } from "../medusa"
import { isLocale } from "../i18n"
import { clearAuthToken, clearCartId, clearLastOrderId, getAuthToken, getCartId, setAuthToken } from "../data/session"

type Result = { ok: true } | { ok: false; error: "invalid" | "exists" | "password_short" | "password_breached" | "rate" | "required" | "email" | "check" | "error" }

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@.]{2,}$/

function mapError(e: unknown): Result {
  if (e instanceof MedusaError) {
    // The security check was missing, expired or refused: the form asks the visitor to do it again.
    if (e.type === "captcha_failed") return { ok: false, error: "check" }
    if (e.type === "password_breached") return { ok: false, error: "password_breached" }
    if (e.status === 429) return { ok: false, error: "rate" }
    // Medusa answers a taken email with 401 "Identity with email already exists", so check the message first.
    if (/exist/i.test(e.message)) return { ok: false, error: "exists" }
    if (e.status === 401) return { ok: false, error: "invalid" }
  }
  return { ok: false, error: "error" }
}

/** Forward the visitor's address so the backend's sign-in limiter counts per visitor, not per storefront. */
async function clientHeaders(): Promise<Record<string, string>> {
  const h = await headers()
  const ip = h.get("cf-connecting-ip")
  return (ip ? { "cf-connecting-ip": ip } : {}) as Record<string, string>
}

async function authFetch(path: string, body: unknown, token?: string, captcha?: string) {
  const res = await fetch(`${(process.env.MEDUSA_BACKEND_URL || "http://localhost:9000").replace(/\/$/, "")}${path}`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-publishable-api-key": process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY || "",
      ...(token ? { authorization: `Bearer ${token}` } : {}),
      ...(captcha ? { "x-turnstile-token": captcha } : {}),
      ...(await clientHeaders()),
    },
    body: JSON.stringify(body),
    cache: "no-store",
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new MedusaError(data?.message || "error", res.status, data?.type)
  return data
}

/** Attach the visitor's bag to their account after they sign in. */
async function claimCart() {
  const cartId = await getCartId()
  if (!cartId) return
  try {
    await medusa(`/store/carts/${cartId}/customer`, { method: "POST", auth: true })
  } catch {
    /* a completed or foreign cart is simply left alone */
  }
}

/**
 * A wrong password costs the backend a slow password-hash check, an unknown
 * email does not, so the time to answer told which emails have accounts.
 * Every failed sign-in now takes at least this long.
 */
const FAILED_SIGN_IN_MS = 1000

async function atLeast<T>(started: number, ms: number, value: T): Promise<T> {
  const wait = started + ms - Date.now()
  if (wait > 0) await new Promise((r) => setTimeout(r, wait))
  return value
}

export async function signIn(email: string, password: string, captcha: string): Promise<Result> {
  const started = Date.now()
  const result = await signInNow(email, password, captcha)
  return result.ok ? result : atLeast(started, FAILED_SIGN_IN_MS, result)
}

async function signInNow(email: string, password: string, captcha: string): Promise<Result> {
  const e = String(email || "").trim().toLowerCase().slice(0, 200)
  if (!EMAIL.test(e) || !password) return { ok: false, error: "invalid" }
  try {
    const { token } = await authFetch("/auth/customer/emailpass", { email: e, password: String(password).slice(0, 200) }, undefined, captcha)
    if (typeof token !== "string") return { ok: false, error: "invalid" }
    await setAuthToken(token)
    await claimCart()
    revalidatePath("/", "layout")
    return { ok: true }
  } catch (err) {
    return mapError(err)
  }
}

/**
 * Step one of a new account. The answer never says whether the email already has an account:
 * the backend emails either a link to finish, or a note that one exists.
 */
export async function requestAccount(input: { email: string; first_name: string; last_name: string; locale: string; captcha: string }): Promise<Result> {
  const email = String(input.email || "").trim().toLowerCase().slice(0, 200)
  const first_name = String(input.first_name || "").trim().slice(0, 80)
  const last_name = String(input.last_name || "").trim().slice(0, 80)
  if (!EMAIL.test(email)) return { ok: false, error: "email" }
  if (!first_name || !last_name) return { ok: false, error: "required" }
  try {
    await authFetch("/store/account-requests", { email, first_name, last_name, locale: isLocale(input.locale) ? input.locale : "en" }, undefined, input.captcha)
    return { ok: true }
  } catch (err) {
    return mapError(err)
  }
}

/** Step two, from the emailed link: choose a password, then sign in. */
export async function completeAccount(token: string, password: string, captcha: string): Promise<Result | { ok: false; error: "expired" | "used" }> {
  const pw = String(password || "")
  if (pw.length < 10 || pw.length > 200) return { ok: false, error: "password_short" }
  try {
    const { email } = await authFetch("/store/account-requests/complete", { token: String(token || "").slice(0, 4000), password: pw })
    // The account exists from here on. If the sign-in that follows is refused, the link cannot be used again, so say "sign in instead".
    let auth: string
    try {
      auth = (await authFetch("/auth/customer/emailpass", { email, password: pw }, undefined, captcha)).token
    } catch {
      return { ok: false, error: "used" }
    }
    await setAuthToken(auth)
    await claimCart()
    revalidatePath("/", "layout")
    return { ok: true }
  } catch (err) {
    if (err instanceof MedusaError && err.type === "password_breached") return { ok: false, error: "password_breached" }
    if (err instanceof MedusaError && err.status === 409) return { ok: false, error: "used" }
    if (err instanceof MedusaError && err.status === 400) return { ok: false, error: "expired" }
    return mapError(err)
  }
}

export async function signOut(localeRaw: string) {
  // End the sign-in on the server too, so a copy of the token stops working.
  const token = await getAuthToken()
  if (token) await authFetch("/store/customers/me/sign-out", {}, token).catch(() => undefined)
  await clearAuthToken()
  // The bag holds the account's email and delivery address, so it goes too:
  // the next person on a shared computer starts with an empty bag.
  await clearCartId()
  // The last order placed here shows its address and pieces to this browser; not after sign-out.
  await clearLastOrderId()
  revalidatePath("/", "layout")
  return { ok: true, locale: isLocale(localeRaw) ? localeRaw : "en" }
}

/** Always answers the same way, so the form does not reveal which emails have accounts. */
export async function requestPasswordReset(email: string, localeRaw: string | undefined, captcha: string): Promise<{ ok: true } | { ok: false; error: "check" }> {
  const e = String(email || "").trim().toLowerCase().slice(0, 200)
  // The backend only uses the language to pick the email's wording and link.
  const locale = isLocale(localeRaw) ? localeRaw : "en"
  if (EMAIL.test(e)) {
    try {
      await authFetch("/auth/customer/emailpass/reset-password", { identifier: e, metadata: { locale } }, undefined, captcha)
    } catch (err) {
      // Only a failed security check is shown; every other answer stays the same so emails are not revealed.
      if (err instanceof MedusaError && err.type === "captcha_failed") return { ok: false, error: "check" }
    }
  }
  return { ok: true }
}

export async function resetPassword(token: string, email: string, password: string): Promise<Result> {
  if (String(password || "").length < 10) return { ok: false, error: "password_short" }
  try {
    await authFetch("/auth/customer/emailpass/update", { email: String(email).trim().toLowerCase(), password }, String(token).slice(0, 2000))
    return { ok: true }
  } catch (err) {
    return mapError(err)
  }
}

export async function toggleWishlist(productId: string, add: boolean): Promise<{ ok: boolean; signedIn: boolean }> {
  if (!(await getAuthToken())) return { ok: false, signedIn: false }
  if (!/^prod_[A-Za-z0-9]+$/.test(productId)) return { ok: false, signedIn: true }
  try {
    if (add) await medusa("/store/customers/me/wishlist", { method: "POST", body: { product_id: productId }, auth: true })
    else await medusa(`/store/customers/me/wishlist/${productId}`, { method: "DELETE", auth: true })
    revalidatePath("/", "layout")
    return { ok: true, signedIn: true }
  } catch {
    return { ok: false, signedIn: true }
  }
}

export type AppointmentInput = {
  name: string
  email: string
  phone: string
  preferred_contact: "email" | "phone" | "whatsapp" | "wechat"
  kind: "boutique" | "video" | "enquiry"
  boutique_handle: string
  preferred_date: string
  message: string
  product_id: string
  locale: string
  turnstile_token: string
}

export async function requestAppointment(input: AppointmentInput): Promise<{ ok: true } | { ok: false; errors: Record<string, string> }> {
  const errors: Record<string, string> = {}
  const name = String(input.name || "").trim()
  const email = String(input.email || "").trim().toLowerCase()
  if (!name) errors.name = "required"
  if (!EMAIL.test(email)) errors.email = "email"
  if (input.preferred_contact !== "email" && !String(input.phone || "").trim()) errors.phone = "required"
  if (Object.keys(errors).length) return { ok: false, errors }
  try {
    await authFetch("/store/appointments", {
      name: name.slice(0, 120),
      email: email.slice(0, 200),
      phone: String(input.phone || "").trim().slice(0, 40) || null,
      preferred_contact: ["email", "phone", "whatsapp", "wechat"].includes(input.preferred_contact) ? input.preferred_contact : "email",
      kind: ["boutique", "video", "enquiry"].includes(input.kind) ? input.kind : "boutique",
      boutique_handle: String(input.boutique_handle || "").slice(0, 60) || null,
      preferred_date: String(input.preferred_date || "").trim().slice(0, 60) || null,
      message: String(input.message || "").trim().slice(0, 2000) || null,
      product_id: /^prod_[A-Za-z0-9]+$/.test(input.product_id || "") ? input.product_id : null,
      locale: isLocale(input.locale) ? input.locale : "en",
      turnstile_token: input.turnstile_token || null,
    })
    return { ok: true }
  } catch (e) {
    // Say what the shopper can do about it: fix the email, finish the check, or write instead of retrying.
    if (e instanceof MedusaError) {
      if (e.status === 429) return { ok: false, errors: { form: "busy" } }
      if (e.type === "captcha_failed") return { ok: false, errors: { form: "check" } }
      if (e.status === 400 && /email/i.test(e.message)) return { ok: false, errors: { email: "email" } }
    }
    return { ok: false, errors: { form: "error" } }
  }
}
