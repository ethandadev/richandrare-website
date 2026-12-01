import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { z } from "@medusajs/framework/zod"
import { CONTENT_MODULE } from "../../../modules/content"
import type ContentModuleService from "../../../modules/content/service"
import { verifyTurnstile } from "../../../lib/turnstile"
import { clientIp } from "../../../lib/rate-limit"
import { Modules } from "@medusajs/framework/utils"

export const StoreAppointmentSchema = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().toLowerCase().email().max(200),
  phone: z.string().trim().max(40).optional().nullable(),
  preferred_contact: z.enum(["email", "phone", "whatsapp", "wechat"]).default("email"),
  boutique_handle: z.string().trim().max(60).optional().nullable(),
  kind: z.enum(["boutique", "video", "enquiry"]).default("boutique"),
  product_id: z.string().regex(/^prod_[A-Za-z0-9]+$/).optional().nullable(),
  preferred_date: z.string().trim().max(60).optional().nullable(),
  message: z.string().trim().max(2000).optional().nullable(),
  locale: z.string().max(10).optional().nullable(),
  turnstile_token: z.string().max(4096).optional().nullable(),
})

export async function POST(req: MedusaRequest<z.infer<typeof StoreAppointmentSchema>>, res: MedusaResponse) {
  const body = req.validatedBody
  const ok = await verifyTurnstile(body.turnstile_token, clientIp(req))
  if (!ok) return res.status(400).json({ type: "captcha_failed", message: "Please complete the check and try again." })
  const { turnstile_token, ...data } = body
  const content: ContentModuleService = req.scope.resolve(CONTENT_MODULE)
  const appt = await content.createAppointments({ ...data, status: "new" } as any)
  // Staff email goes out from a subscriber, so a slow mail provider never holds up the visitor.
  await req.scope.resolve(Modules.EVENT_BUS).emit({ name: "rr.appointment.requested", data: { id: appt.id } })
  res.status(201).json({ appointment: { id: appt.id } })
}
