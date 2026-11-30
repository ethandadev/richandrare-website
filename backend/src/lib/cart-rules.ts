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
