import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { CONTENT_MODULE } from "../../../modules/content"
import type ContentModuleService from "../../../modules/content/service"

export async function GET(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const content: ContentModuleService = req.scope.resolve(CONTENT_MODULE)
  const take = Math.min(Number(req.query.limit) || 50, 200)
  const skip = Math.max(Number(req.query.offset) || 0, 0)
  const status = typeof req.query.status === "string" ? req.query.status : undefined
  const filters: any = status && ["new", "contacted", "booked", "closed"].includes(status) ? { status } : {}
  const [items, count] = await content.listAndCountAppointments(filters, { take, skip, order: { created_at: "DESC" } })
  res.json({ items, count, limit: take, offset: skip })
}
