import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { STAFF_MODULE } from "../../../modules/staff"
import type StaffModuleService from "../../../modules/staff/service"

export async function GET(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const staff: StaffModuleService = req.scope.resolve(STAFF_MODULE)
  const take = Math.min(Number(req.query.limit) || 50, 200)
  const skip = Math.max(Number(req.query.offset) || 0, 0)
  const filters: any = {}
  if (typeof req.query.actor_email === "string" && req.query.actor_email) filters.actor_email = req.query.actor_email
  if (req.query.refused === "true") filters.allowed = false
  const [items, count] = await staff.listAndCountAuditEntries(filters, { take, skip, order: { created_at: "DESC" } })
  res.json({ items, count, limit: take, offset: skip })
}
