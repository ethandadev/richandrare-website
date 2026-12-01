import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { accessFor } from "../../../../lib/permissions"

/** The signed-in staff member's role and which house screens it opens. Any role may ask. */
export async function GET(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  res.json(accessFor((req as any).staff_role, req.auth_context.actor_id))
}
