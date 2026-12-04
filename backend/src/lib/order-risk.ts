/**
 * Review flags for a new order. They never block an order: they tell staff, in the
 * new-order email and on the order, what to look at before the piece leaves the shop.
 * Stripe Radar does the scoring; these cover what Radar cannot see (the shop's own rules).
 */
export type RiskInput = {
  /** Order total in the order currency's major unit (HK$ for this shop). */
  total: number
  reviewAbove: number
  pickup: boolean
  shippingCountry?: string | null
  /** Billing country the cardholder typed into the card form. */
  billingCountry?: string | null
  /** Country the card was issued in. */
  cardCountry?: string | null
  cvcCheck?: string | null
  postalCheck?: string | null
  /** Radar's own level: normal, elevated, highest. */
  radarLevel?: string | null
  addressText?: string | null
  email?: string | null
  isGuest: boolean
  ordersToday: number
  accountAgeHours?: number | null
}

export type RiskFlag = { code: string; message: string }

/** Parcel-forwarding and mail-drop names. A hint only, so staff decide. */
const FORWARDER = /\b(freight forward\w*|forwarding|reship\w*|mail ?forward\w*|parcel ?forward\w*|package ?forward\w*|mailbox|po box|p\.o\. box|pmb|suite for forwarding|shipito|myus|stackry|planet express|vpost|tenso|zenmarket|buyandship|transglobal|4px|yamato transport)\b|集運|转运|轉運|集运|郵政信箱|邮政信箱/i
const HOTEL = /\b(hotel|motel|hostel|resort|inn|lodge|guesthouse|guest house|serviced apartment|concierge|front desk|c\/o)\b|酒店|賓館|宾馆|旅館|旅馆|客棧|代收/i
const DISPOSABLE = /@(mailinator|guerrillamail|10minutemail|tempmail|temp-mail|yopmail|trashmail|sharklasers|getnada|dispostable|maildrop|throwaway)\./i

const same = (a?: string | null, b?: string | null) => !!a && !!b && a.toLowerCase() === b.toLowerCase()

export function evaluateOrderRisk(i: RiskInput): RiskFlag[] {
  const f: RiskFlag[] = []
  const add = (code: string, message: string) => f.push({ code, message })

  if (i.total >= i.reviewAbove) add("high_value", `High value order (at or above ${i.reviewAbove}). Check the buyer before shipping.`)
  if (i.radarLevel === "elevated" || i.radarLevel === "highest") add("radar", `Stripe Radar rated this payment "${i.radarLevel}".`)
  if (i.cvcCheck === "fail") add("cvc_fail", "The card security code check failed.")
  if (i.postalCheck === "fail") add("avs_fail", "The card's billing postcode check failed.")
  if (i.billingCountry && i.shippingCountry && !i.pickup && !same(i.billingCountry, i.shippingCountry)) {
    add("country_mismatch", `Billing country (${i.billingCountry.toUpperCase()}) is not the delivery country (${i.shippingCountry.toUpperCase()}).`)
  }
  if (i.cardCountry && i.shippingCountry && !i.pickup && !same(i.cardCountry, i.shippingCountry)) {
    add("card_country", `The card was issued in ${i.cardCountry.toUpperCase()}, delivery is to ${i.shippingCountry.toUpperCase()}.`)
  }
  if (!i.pickup && i.addressText) {
    if (FORWARDER.test(i.addressText)) add("forwarder", "The delivery address looks like a freight forwarder, reshipper or mailbox.")
    if (HOTEL.test(i.addressText)) add("hotel", "The delivery address looks like a hotel or a care-of address.")
  }
  if (i.email && DISPOSABLE.test(i.email)) add("disposable_email", "The email address is from a disposable email service.")
  if (i.isGuest && i.total >= i.reviewAbove / 2) add("guest_high", "Guest checkout on a larger order.")
  if (i.accountAgeHours != null && i.accountAgeHours < 24 && i.total >= i.reviewAbove / 2) add("new_account", "The account was created in the last 24 hours.")
  if (i.ordersToday > 1) add("repeat_today", `${i.ordersToday} orders from this email today.`)
  return f
}

/** Order value from which staff are asked to check the buyer. HK$, editable with RISK_REVIEW_ABOVE_HKD. */
export function reviewThreshold(env: NodeJS.ProcessEnv = process.env) {
  const n = Number(env.RISK_REVIEW_ABOVE_HKD)
  return Number.isFinite(n) && n > 0 ? n : 20000
}

export type StripeCheck = { billingCountry: string | null; cardCountry: string | null; cvcCheck: string | null; postalCheck: string | null; radarLevel: string | null }

/**
 * Reads the card checks Stripe ran for a payment. Needs STRIPE_API_KEY; returns null
 * when it is missing or Stripe cannot be reached, so an order is never held up by it.
 */
export async function fetchStripeChecks(paymentIntentId: string, env: NodeJS.ProcessEnv = process.env, doFetch: typeof fetch = fetch): Promise<StripeCheck | null> {
  const key = env.STRIPE_API_KEY
  if (!key || !/^pi_[A-Za-z0-9]+$/.test(paymentIntentId)) return null
  try {
    const res = await doFetch(`https://api.stripe.com/v1/payment_intents/${paymentIntentId}?expand[]=latest_charge`, {
      headers: { Authorization: `Bearer ${key}` },
      signal: AbortSignal.timeout(5000),
    })
    if (!res.ok) return null
    const pi: any = await res.json()
    const ch = pi.latest_charge && typeof pi.latest_charge === "object" ? pi.latest_charge : null
    if (!ch) return null
    const card = ch.payment_method_details?.card
    return {
      billingCountry: ch.billing_details?.address?.country ?? null,
      cardCountry: card?.country ?? null,
      cvcCheck: card?.checks?.cvc_check ?? null,
      postalCheck: card?.checks?.address_postal_code_check ?? null,
      radarLevel: ch.outcome?.risk_level ?? null,
    }
  } catch {
    return null
  }
}
