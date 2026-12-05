import { MedusaError } from "@medusajs/framework/utils"

/** Most of one piece in one line of the bag. The storefront uses the same limit. */
export const MAX_QTY_PER_LINE = 5

/** Whole pieces only, 1 to MAX_QTY_PER_LINE. Zero is allowed only when removing a line. */
export function assertQuantity(quantity: unknown, { allowZero = false } = {}) {
  const q = Number(quantity)
  const min = allowZero ? 0 : 1
  if (!Number.isInteger(q) || q < min || q > MAX_QTY_PER_LINE) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      `Quantity must be a whole number from 1 to ${MAX_QTY_PER_LINE}.`
    )
  }
}

type PieceFlags = { price_on_request?: boolean | null } | null | undefined

/** Price-on-request pieces are sold in the boutique, never through the online checkout. */
export function assertSellableOnline(title: string, piece: PieceFlags) {
  if (piece?.price_on_request) {
    throw new MedusaError(
      MedusaError.Types.NOT_ALLOWED,
      `${title} is price on request. Please contact us or book an appointment to buy it.`
    )
  }
}

/**
 * The built-in "system" payment provider marks every payment as paid without
 * taking any money. It is for local testing only.
 */
export function assertRealPayment(providerIds: string[]) {
  const manualAllowed = process.env.NODE_ENV !== "production" || process.env.ALLOW_MANUAL_PAYMENTS === "true"
  if (!manualAllowed && providerIds.some((id) => id === "pp_system_default" || id.startsWith("pp_system"))) {
    throw new MedusaError(MedusaError.Types.NOT_ALLOWED, "This payment method is not available. Please pay by card.")
  }
}

type Amount = number | string | { numeric?: number; valueOf(): unknown } | null | undefined

function toNumber(v: Amount): number {
  if (v === null || v === undefined) return NaN
  if (typeof v === "object" && typeof (v as any).numeric === "number") return (v as any).numeric
  return Number(v)
}

const same = (a: number, b: number) => Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) < 0.005

/** Payment sessions Medusa can still turn into a payment. */
const PROCESSABLE = new Set(["pending", "requires_more", "authorized", "captured", "pending_authorization"])

type PaymentSnapshot = {
  total: Amount
  currency_code?: string | null
  payment_collection?: {
    amount: Amount
    currency_code?: string | null
    payment_sessions?: ({ amount: Amount; currency_code?: string | null; status?: string | null } | null)[] | null
  } | null
}

/**
 * Medusa does not compare the payment with the order total when it turns a bag
 * into an order: it charges whatever amount the payment was set up for. If the
 * bag changed after that and the payment was not refreshed, the order would be
 * created for more than was paid. Refuse unless the payment matches to the cent.
 */
export function assertPaymentMatchesTotal(cart: PaymentSnapshot) {
  const total = toNumber(cart.total)
  if (same(total, 0)) return
  const pc = cart.payment_collection
  const mismatch = () =>
    new MedusaError(
      MedusaError.Types.NOT_ALLOWED,
      "Your bag changed after payment was set up. Please review your bag and pay again."
    )
  if (!pc) throw mismatch()
  const currency = (cart.currency_code ?? "").toLowerCase()
  if ((pc.currency_code ?? "").toLowerCase() !== currency || !same(toNumber(pc.amount), total)) throw mismatch()
  const live = (pc.payment_sessions ?? []).filter((s): s is NonNullable<typeof s> => !!s && PROCESSABLE.has(String(s.status)))
  if (!live.length) return // Medusa refuses a bag with no usable payment on its own.
  for (const s of live) {
    if (!same(toNumber(s.amount), total)) throw mismatch()
    if (s.currency_code && s.currency_code.toLowerCase() !== currency) throw mismatch()
  }
}

/**
 * Nothing leaves the shop for free: every line must carry a real price and the
 * order must cost something. A piece saved with a price of 0 by mistake, or a
 * 100% discount, is refused at payment rather than sent out unpaid.
 */
export function assertNotFree(cart: { total: Amount; items?: ({ title?: string | null; product_title?: string | null; unit_price: Amount } | null)[] | null }) {
  for (const item of cart.items ?? []) {
    if (!item) continue
    const price = toNumber(item.unit_price)
    if (!(Number.isFinite(price) && price > 0)) {
      throw new MedusaError(
        MedusaError.Types.NOT_ALLOWED,
        `${item.product_title || item.title || "A piece in your bag"} has no price yet. Please contact us to buy it.`
      )
    }
  }
  const total = toNumber(cart.total)
  if (!(Number.isFinite(total) && total > 0)) {
    throw new MedusaError(MedusaError.Types.NOT_ALLOWED, "This order has no amount to pay. Please contact us.")
  }
}

/**
 * The preview and test shop can give every piece a HK$100 "sample price". On
 * the live shop that would sell everything for HK$100, so those prices are
 * refused there, in the seed script and again at payment.
 */
export function samplePricesAllowed(env: NodeJS.ProcessEnv = process.env) {
  return env.NODE_ENV !== "production"
}

export function assertNotSamplePrice(title: string, productMetadata: Record<string, unknown> | null | undefined, env: NodeJS.ProcessEnv = process.env) {
  if (productMetadata?.sample_price === true && !samplePricesAllowed(env)) {
    throw new MedusaError(
      MedusaError.Types.NOT_ALLOWED,
      `${title} only has a sample price. Please contact us to buy it.`
    )
  }
}

/** Ring sizes the shop offers (Hong Kong numbers), or "unsure" when the customer will tell us later. Matches storefront/src/lib/ring-sizes.ts. */
export const RING_SIZE_CODES = new Set([...Array.from({ length: 15 }, (_, i) => String(i + 8)), "unsure"])

type RingProduct = { categories?: ({ handle?: string | null } | null)[] | null; variants?: unknown[] | null } | null | undefined

/** A ring with no size options of its own needs a ring size on its line. The storefront asks for it by the same rule. */
export function needsRingSize(product: RingProduct) {
  const isRing = !!product?.categories?.some((c) => c?.handle === "rings")
  return isRing && (product?.variants?.length ?? 0) <= 1
}

export function assertRingSize(title: string, product: RingProduct, metadata: Record<string, unknown> | null | undefined) {
  if (!needsRingSize(product)) return
  const size = metadata?.ring_size
  if (typeof size !== "string" || !RING_SIZE_CODES.has(size)) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      `${title} needs a ring size. Please remove it from your bag and add it again with a size.`
    )
  }
}
