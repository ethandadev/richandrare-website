import type { SubscriberArgs, SubscriberConfig } from "@medusajs/framework"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { staffAppointment } from "../lib/email/templates"
import { adminUrl, brand, sendAll, sendEmail, staffRecipients } from "../lib/email/send"
import { CONTENT_MODULE } from "../modules/content"
import type ContentModuleService from "../modules/content/service"

export const APPOINTMENT_REQUESTED = "rr.appointment.requested"

/**
 * Tells the staff inbox about a new appointment request. Nothing is sent to the
 * address typed into the form, so the form can't be used to send mail to strangers.
 */
export default async function appointmentEmail({ event, container }: SubscriberArgs<{ id: string }>) {
  const inboxes = await staffRecipients(container)
  if (!inboxes.length) return
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const content: ContentModuleService = container.resolve(CONTENT_MODULE)
  const [appt] = await content.listAppointments({ id: event.data.id } as any)
  if (!appt) return
  const a = appt as any
  let piece: string | null = null
  if (a.product_id) {
    const query = container.resolve(ContainerRegistrationKeys.QUERY)
    const { data } = await query.graph({ entity: "product", fields: ["title", "handle"], filters: { id: a.product_id } })
    piece = data[0] ? `${(data[0] as any).title} (${(data[0] as any).handle})` : a.product_id
  }
  const rendered = staffAppointment(
    {
      name: a.name, email: a.email, phone: a.phone ?? null, preferredContact: a.preferred_contact, kind: a.kind,
      boutique: a.boutique_handle ?? null, preferredDate: a.preferred_date ?? null, message: a.message ?? null, piece, locale: a.locale ?? "en",
    },
    adminUrl("/appointments"),
    brand()
  )
  try {
    await sendAll(inboxes.map((to) => () => sendEmail(container, {
      to,
      template: "appointment-staff",
      rendered,
      idempotencyKey: `appointment-staff-${a.id}-${to}`,
      resource: { id: a.id, type: "appointment" },
    })))
  } catch (e) {
    logger.error(`Appointment notice ${a.id}: ${(e as Error).message}`)
    throw e
  }
}

export const config: SubscriberConfig = { event: APPOINTMENT_REQUESTED }
