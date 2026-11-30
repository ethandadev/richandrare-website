import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { z } from "@medusajs/framework/zod"
import { WISHLIST_MODULE } from "../../../../../modules/wishlist"
import type WishlistModuleService from "../../../../../modules/wishlist/service"

export const StoreWishlistAddSchema = z.object({
  product_id: z.string().regex(/^prod_[A-Za-z0-9]+$/),
})

const MAX_ITEMS = 200

/** The signed-in customer's wish list. The customer id always comes from the session, never the request. */
export async function GET(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const wishlist: WishlistModuleService = req.scope.resolve(WISHLIST_MODULE)
  const items = await wishlist.listWishlistItems(
    { customer_id: req.auth_context.actor_id },
    { order: { created_at: "DESC" }, take: MAX_ITEMS }
  )
  res.json({ items: items.map((i) => ({ id: i.id, product_id: i.product_id, created_at: i.created_at })) })
}

export async function POST(req: AuthenticatedMedusaRequest<z.infer<typeof StoreWishlistAddSchema>>, res: MedusaResponse) {
  const customer_id = req.auth_context.actor_id
  const { product_id } = req.validatedBody
  const wishlist: WishlistModuleService = req.scope.resolve(WISHLIST_MODULE)
  const query = req.scope.resolve("query")
  const { data: products } = await query.graph({
    entity: "product",
    fields: ["id"],
    filters: { id: product_id, status: "published" },
  })
  if (!products.length) return res.status(404).json({ type: "not_found", message: "Piece not found" })
  const existing = await wishlist.listWishlistItems({ customer_id, product_id }, { take: 1 })
  if (!existing.length) {
    const [, count] = await wishlist.listAndCountWishlistItems({ customer_id }, { take: 1 })
    if (count >= MAX_ITEMS) return res.status(400).json({ type: "invalid_data", message: "Your wish list is full." })
    await wishlist.createWishlistItems({ customer_id, product_id })
  }
  res.status(201).json({ product_id })
}
