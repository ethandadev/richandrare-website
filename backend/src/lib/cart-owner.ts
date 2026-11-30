import type { MedusaNextFunction, MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"

/**
 * Medusa lets any signed-in customer who knows a cart's id move that cart to
 * their own account. Refuse it when the cart already belongs to another
 * customer with an account, so a leaked cart link cannot be taken over.
 */
export async function guardCartOwner(req: MedusaRequest, res: MedusaResponse, next: MedusaNextFunction) {
  const actorId = (req as any).auth_context?.actor_id as string | undefined
  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({
    entity: "cart",
    fields: ["id", "customer_id", "customer.has_account"],
    filters: { id: req.params.id },
  })
  const cart = data[0] as any
  if (cart?.customer_id && cart.customer_id !== actorId && cart.customer?.has_account) {
    return res.status(403).json({ type: "not_allowed", message: "This bag belongs to another account." })
  }
  next()
}
