"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { medusa, MedusaError } from "../medusa"
import { isLocale, MEDUSA_LOCALE, type Locale } from "../i18n"
import { cleanRingSize } from "../ring-sizes"
import { getRegion } from "../data/catalog"
import { getBoutiques } from "../data/content"
import { boutiqueCountry } from "../boutique-geo"
import { CART_FIELDS, getCart, type Cart } from "../data/cart"
import { clearCartId, getAuthToken, getCartId, setCartId, setLastOrderId } from "../data/session"

const MAX_QTY = 5
const ID = /^[a-z]+_[A-Za-z0-9]+$/

type Result = { ok: true } | { ok: false; error: string }

async function ensureCart(locale: Locale): Promise<string> {
  const existing = await getCart(locale)
  if (existing) return existing.id
  const region = await getRegion()
  const authed = !!(await getAuthToken())
  const { cart } = await medusa<{ cart: Cart }>("/store/carts", {
    method: "POST",
    body: { region_id: region.id, ...(MEDUSA_LOCALE[locale] ? { locale: MEDUSA_LOCALE[locale] } : {}) },
    auth: authed,
  })
  await setCartId(cart.id)
  return cart.id
}

/** Prices come from Medusa on the server. The browser only says which piece. */
export async function addToBag(variantId: string, localeRaw: string, ringSizeRaw?: string): Promise<Result> {
  const locale: Locale = isLocale(localeRaw) ? localeRaw : "en"
  if (!ID.test(variantId)) return { ok: false, error: "invalid" }
  const ringSize = ringSizeRaw === undefined ? null : cleanRingSize(ringSizeRaw)
  if (ringSizeRaw !== undefined && !ringSize) return { ok: false, error: "invalid" }
  try {
    const cartId = await ensureCart(locale)
    const cart = await getCart(locale)
    const line = cart?.items.find((i) => i.variant_id === variantId && (i.metadata?.ring_size ?? null) === ringSize)
    if (line) {
      // At the limit nothing is added, and the shopper is told so rather than shown "Added".
      if (line.quantity >= MAX_QTY) return { ok: false, error: "limit" }
      await medusa(`/store/carts/${cartId}/line-items/${line.id}`, { method: "POST", body: { quantity: line.quantity + 1 }, auth: true })
    } else {
      await medusa(`/store/carts/${cartId}/line-items`, { method: "POST", body: { variant_id: variantId, quantity: 1, ...(ringSize ? { metadata: { ring_size: ringSize } } : {}) }, auth: true })
    }
    revalidatePath("/", "layout")
    return { ok: true }
  } catch (e) {
    return { ok: false, error: e instanceof MedusaError ? e.message : "error" }
  }
}

/** Undo after Remove: puts the piece back at the quantity it had. */
export async function restoreLine(variantId: string, quantity: number, localeRaw: string, ringSizeRaw?: string): Promise<Result> {
  const locale: Locale = isLocale(localeRaw) ? localeRaw : "en"
  if (!ID.test(variantId)) return { ok: false, error: "invalid" }
  const q = Math.max(1, Math.min(MAX_QTY, Math.floor(Number(quantity) || 1)))
  const ringSize = ringSizeRaw ? cleanRingSize(ringSizeRaw) : null
  try {
    const cartId = await ensureCart(locale)
    const cart = await getCart(locale)
    const line = cart?.items.find((i) => i.variant_id === variantId && (i.metadata?.ring_size ?? null) === ringSize)
    if (line) await medusa(`/store/carts/${cartId}/line-items/${line.id}`, { method: "POST", body: { quantity: Math.min(MAX_QTY, Math.max(line.quantity, q)) }, auth: true })
    else await medusa(`/store/carts/${cartId}/line-items`, { method: "POST", body: { variant_id: variantId, quantity: q, ...(ringSize ? { metadata: { ring_size: ringSize } } : {}) }, auth: true })
    revalidatePath("/", "layout")
    return { ok: true }
  } catch (e) {
    return { ok: false, error: e instanceof MedusaError ? e.message : "error" }
  }
}

export async function updateLine(lineId: string, quantity: number): Promise<Result> {
  const cartId = await getCartId()
  if (!cartId || !ID.test(lineId)) return { ok: false, error: "invalid" }
  const q = Math.max(0, Math.min(MAX_QTY, Math.floor(Number(quantity) || 0)))
  try {
    if (q === 0) await medusa(`/store/carts/${cartId}/line-items/${lineId}`, { method: "DELETE", auth: true })
    else await medusa(`/store/carts/${cartId}/line-items/${lineId}`, { method: "POST", body: { quantity: q }, auth: true })
    revalidatePath("/", "layout")
    return { ok: true }
  } catch (e) {
    return { ok: false, error: e instanceof MedusaError ? e.message : "error" }
  }
}

export type AddressInput = {
  email: string
  first_name: string
  last_name: string
  phone: string
  address_1: string
  address_2: string
  city: string
  province: string
  postal_code: string
  country_code: string
  method: "insured" | "pickup"
  duties_ack: boolean
  marketing: boolean
  gift_message: string
  /** Handle of the boutique where a collected order is picked up. */
  boutique?: string
}

export type FieldErrors = Partial<Record<keyof AddressInput | "form", string>>

const clip = (v: unknown, n: number) => String(v ?? "").trim().slice(0, n)

/** Saves contact, address and delivery method in one step, checked on the server. */
export async function saveDelivery(raw: AddressInput, localeRaw: string): Promise<{ ok: true } | { ok: false; errors: FieldErrors }> {
  const locale: Locale = isLocale(localeRaw) ? localeRaw : "en"
  const cart = await getCart(locale)
  if (!cart || !cart.items.length) return { ok: false, errors: { form: "empty" } }

  const input = {
    email: clip(raw.email, 200).toLowerCase(),
    first_name: clip(raw.first_name, 80),
    last_name: clip(raw.last_name, 80),
    phone: clip(raw.phone, 40),
    address_1: clip(raw.address_1, 200),
    address_2: clip(raw.address_2, 200),
    city: clip(raw.city, 100),
    province: clip(raw.province, 100),
    postal_code: clip(raw.postal_code, 20),
    country_code: clip(raw.country_code, 2).toLowerCase(),
    method: raw.method === "pickup" ? "pickup" : "insured",
    duties_ack: raw.duties_ack === true,
    marketing: raw.marketing === true,
    gift_message: clip(raw.gift_message, 300),
    boutique: clip(raw.boutique, 60),
  } as AddressInput

  const errors: FieldErrors = {}
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email)) errors.email = "email"
  for (const k of ["first_name", "last_name", "phone"] as const) if (!input[k]) errors[k] = "required"
  const countries = cart.region?.countries.map((c) => c.iso_2) ?? []
  const pickup = input.method === "pickup"
  if (!pickup) {
    for (const k of ["address_1", "city"] as const) if (!input[k]) errors[k] = "required"
    if (!countries.includes(input.country_code)) errors.country_code = "country"
    if (input.country_code !== "hk" && !input.duties_ack) errors.duties_ack = "duties"
  }
  if (Object.keys(errors).length) return { ok: false, errors }

  // The boutique comes from the shop's own list; an unknown or switched-off handle falls back to the first one that takes collection.
  const pickupBoutiques = pickup ? (await getBoutiques(locale).catch(() => [])).filter((b) => b.accepts_pickup) : []
  const boutique = pickupBoutiques.find((b) => b.handle === input.boutique) ?? pickupBoutiques[0]
  if (pickup && !boutique) return { ok: false, errors: { form: "method" } }
  const address = pickup && boutique
    ? { first_name: input.first_name, last_name: input.last_name, phone: input.phone, address_1: boutique.address, city: boutique.name, country_code: boutiqueCountry(boutique) }
    : {
        first_name: input.first_name, last_name: input.last_name, phone: input.phone, address_1: input.address_1,
        address_2: input.address_2 || undefined, city: input.city, province: input.province || undefined,
        postal_code: input.postal_code || undefined, country_code: input.country_code,
      }

  try {
    await medusa(`/store/carts/${cart.id}`, {
      method: "POST",
      auth: true,
      body: {
        email: input.email,
        shipping_address: address,
        billing_address: address,
        metadata: {
          duties_acknowledged: pickup || input.country_code === "hk" ? "not_needed" : new Date().toISOString(),
          marketing_opt_in: input.marketing,
          gift_message: input.gift_message || null,
          locale,
        },
      },
    })
    const { shipping_options } = await medusa<{ shipping_options: { id: string; type?: { code: string } }[] }>("/store/shipping-options", {
      query: { cart_id: cart.id, fields: "id,*type" },
    })
    const option = shipping_options.find((o) => o.type?.code === input.method)
    if (!option) return { ok: false, errors: { form: "method" } }
    await medusa(`/store/carts/${cart.id}/shipping-methods`, { method: "POST", body: { option_id: option.id, data: { delivery: input.method, ...(pickup && boutique ? { pickup: boutique.handle } : {}) } }, auth: true })
    revalidatePath("/", "layout")
    return { ok: true }
  } catch (e) {
    return { ok: false, errors: { form: e instanceof MedusaError ? e.message : "error" } }
  }
}

/**
 * Creates (or reuses) the payment session for the bag's current total and
 * returns what the browser needs. With Stripe this is the PaymentIntent's
 * client secret; the amount is set by the server from the bag, never the browser.
 */
export async function startPayment(captcha: string): Promise<{ ok: true; provider: string; clientSecret: string | null; total: number } | { ok: false; error: string }> {
  const cart = await getCart()
  if (!cart || !cart.items.length || !cart.shipping_methods?.length) return { ok: false, error: "not_ready" }
  try {
    let collectionId = cart.payment_collection?.id
    if (!collectionId) {
      const { payment_collection } = await medusa<{ payment_collection: { id: string } }>("/store/payment-collections", {
        method: "POST",
        body: { cart_id: cart.id },
      })
      collectionId = payment_collection.id
    }
    const { payment_providers } = await medusa<{ payment_providers: { id: string }[] }>("/store/payment-providers", {
      query: { region_id: cart.region_id },
    })
    const provider = payment_providers.find((p) => p.id.startsWith("pp_stripe"))?.id
      ?? (process.env.NODE_ENV !== "production" ? payment_providers.find((p) => p.id === "pp_system_default")?.id : undefined)
    if (!provider) return { ok: false, error: "no_provider" }
    const { payment_collection } = await medusa<{ payment_collection: { payment_sessions: { provider_id: string; data: any }[] } }>(
      `/store/payment-collections/${collectionId}/payment-sessions`,
      { method: "POST", body: { provider_id: provider }, auth: true, headers: captcha ? { "x-turnstile-token": String(captcha).slice(0, 2048) } : undefined }
    )
    const session = payment_collection.payment_sessions.find((s) => s.provider_id === provider)
    return { ok: true, provider, clientSecret: session?.data?.client_secret ?? null, total: cart.total }
  } catch (e) {
    if (e instanceof MedusaError && e.type === "captcha_failed") return { ok: false, error: "captcha" }
    return { ok: false, error: e instanceof MedusaError ? e.message : "error" }
  }
}

/**
 * Turns the bag into an order. Medusa checks with Stripe that the payment
 * really succeeded for the right amount before it creates the order; the
 * Stripe webhook does the same if the browser never comes back.
 */
export async function completeOrder(localeRaw: string): Promise<{ ok: false; error: string } | never> {
  const locale: Locale = isLocale(localeRaw) ? localeRaw : "en"
  const cartId = await getCartId()
  if (!cartId) return { ok: false, error: "no_cart" }
  let orderId: string
  try {
    const res = await medusa<{ type: "order"; order: { id: string } } | { type: "cart"; error: { message: string } }>(
      `/store/carts/${cartId}/complete`,
      { method: "POST", auth: true }
    )
    if (res.type !== "order") return { ok: false, error: res.error?.message || "not_completed" }
    orderId = res.order.id
  } catch (e) {
    return { ok: false, error: e instanceof MedusaError ? e.message : "error" }
  }
  await clearCartId()
  await setLastOrderId(orderId)
  revalidatePath("/", "layout")
  redirect(`/${locale}/order/${orderId}`)
}
