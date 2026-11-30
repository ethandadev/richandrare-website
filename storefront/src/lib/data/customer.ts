import "server-only"
import { medusa, MedusaError } from "../medusa"
import { getAuthToken } from "./session"

export type Customer = {
  id: string
  email: string
  first_name: string | null
  last_name: string | null
  addresses: { id: string; first_name: string; last_name: string; address_1: string; address_2: string | null; city: string; province: string | null; postal_code: string | null; country_code: string; phone: string | null }[]
}

export async function getCustomer(): Promise<Customer | null> {
  if (!(await getAuthToken())) return null
  try {
    const { customer } = await medusa<{ customer: Customer }>("/store/customers/me", { auth: true, query: { fields: "id,email,first_name,last_name,*addresses" } })
    return customer
  } catch (e) {
    if (e instanceof MedusaError && (e.status === 401 || e.status === 404)) return null
    throw e
  }
}

export async function getWishlistIds(): Promise<string[]> {
  if (!(await getAuthToken())) return []
  try {
    const { items } = await medusa<{ items: { product_id: string }[] }>("/store/customers/me/wishlist", { auth: true })
    return items.map((i) => i.product_id)
  } catch {
    return []
  }
}

export async function getOrders() {
  const { orders } = await medusa<{ orders: { id: string; display_id: number; created_at: string; total: number; currency_code: string; status: string; fulfillment_status: string; payment_status: string; items: { id: string; title: string; product_title: string; thumbnail: string | null }[] }[] }>(
    "/store/orders",
    { auth: true, query: { fields: "id,display_id,created_at,total,currency_code,status,fulfillment_status,payment_status,*items", limit: 50, order: "-created_at" } }
  )
  return orders
}
