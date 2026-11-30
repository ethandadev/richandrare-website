import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { z } from "@medusajs/framework/zod"
import { CONTENT_MODULE } from "../../../../modules/content"
import type ContentModuleService from "../../../../modules/content/service"

export const AdminAppointmentUpdateSchema = z.object({
  status: z.enum(["new", "contacted", "booked", "closed"]).optional(),
  staff_note: z.string().max(2000).nullable().optional(),
})

export async function POST(req: AuthenticatedMedusaRequest<z.infer<typeof AdminAppointmentUpdateSchema>>, res: MedusaResponse) {
  const content: ContentModuleService = req.scope.resolve(CONTENT_MODULE)
  await content.retrieveAppointment(req.params.id)
  const item = await content.updateAppointments({ id: req.params.id, ...req.validatedBody })
  res.json({ item })
}
