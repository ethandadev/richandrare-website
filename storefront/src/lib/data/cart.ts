import "server-only"
import { medusa, MedusaError } from "../medusa"
import type { Locale } from "../i18n"
import { getAuthToken, getCartId } from "./session"

export const CART_FIELDS =
  "id,email,currency_code,region_id,metadata,subtotal,total,item_total,shipping_total,discount_total,tax_total," +
  "*items,*items.variant,*items.product,items.product.handle,items.product.metadata," +
  "*shipping_address,*shipping_methods,*payment_collection,*payment_collection.payment_sessions,*region,*region.countries"

export type Cart = {
  id: string
  email: string | null
  currency_code: string
  region_id: string
  metadata: Record<string, unknown> | null
  subtotal: number
  item_total: number
  total: number
  shipping_total: number
  discount_total: number
  items: {
    id: string
    title: string
    product_title: string
    product_handle: string
    product_id: string
    thumbnail: string | null
    quantity: number
    unit_price: number
    total: number
    variant_id: string
    metadata?: Record<string, unknown> | null
    variant?: { manage_inventory: boolean; inventory_quantity?: number }
    product?: { handle: string; metadata: Record<string, unknown> | null }
  }[]
  shipping_address: Record<string, string | null> | null
  shipping_methods: { id: string; shipping_option_id: string; name: string; amount: number; data?: Record<string, unknown> | null }[]
  payment_collection?: { id: string; payment_sessions?: { id: string; provider_id: string; data: Record<string, any>; status: string }[] } | null
  region?: { countries: { iso_2: string; display_name: string }[] }
}

/** The visitor's bag, or null when there is none (or it was already turned into an order). */
export async function getCart(locale?: Locale): Promise<Cart | null> {
  const id = await getCartId()
  if (!id) return null
  try {
    const { cart } = await medusa<{ cart: Cart & { completed_at?: string | null } }>(`/store/carts/${id}`, {
      query: { fields: CART_FIELDS + ",completed_at" },
      locale,
      auth: !!(await getAuthToken()),
    })
    if (cart.completed_at) return null
    return cart
  } catch (e) {
    if (e instanceof MedusaError && (e.status === 404 || e.status === 400)) return null
    throw e
  }
}

export async function getShippingOptions(cartId: string, locale?: Locale) {
  const { shipping_options } = await medusa<{ shipping_options: { id: string; name: string; amount: number; calculated_price?: { calculated_amount: number }; type?: { code: string } }[] }>(
    "/store/shipping-options",
    { query: { cart_id: cartId, fields: "id,name,amount,*type,*calculated_price" }, locale }
  )
  return shipping_options
}
