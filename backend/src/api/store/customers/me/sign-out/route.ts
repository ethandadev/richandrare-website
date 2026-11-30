import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { Modules } from "@medusajs/framework/utils"
import { forgetSignOut, SIGNED_OUT_KEY } from "../../../../../lib/signed-out"

/** Ends every sign-in of this customer that was made before now. */
export async function POST(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const id = req.auth_context.actor_id
  const customers = req.scope.resolve(Modules.CUSTOMER)
  const c = await customers.retrieveCustomer(id, { select: ["id", "metadata"] })
  await customers.updateCustomers(id, { metadata: { ...(c.metadata ?? {}), [SIGNED_OUT_KEY]: new Date().toISOString() } })
  forgetSignOut(id)
  res.json({ signed_out: true })
}
