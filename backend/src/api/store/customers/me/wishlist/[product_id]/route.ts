import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { WISHLIST_MODULE } from "../../../../../../modules/wishlist"
import type WishlistModuleService from "../../../../../../modules/wishlist/service"

export async function DELETE(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const wishlist: WishlistModuleService = req.scope.resolve(WISHLIST_MODULE)
  const items = await wishlist.listWishlistItems({
    customer_id: req.auth_context.actor_id,
    product_id: String(req.params.product_id),
  })
  if (items.length) await wishlist.deleteWishlistItems(items.map((i) => i.id))
  res.json({ product_id: req.params.product_id, deleted: true })
}
