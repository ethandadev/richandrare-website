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
