import type { SubscriberArgs, SubscriberConfig } from "@medusajs/framework"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { appointmentConfirmation, staffAppointment } from "../lib/email/templates"
import { toEmailLocale } from "../lib/email/strings"
import { adminUrl, brand, sendAll, sendEmail, staffRecipients } from "../lib/email/send"
import { CONTENT_MODULE } from "../modules/content"
import type ContentModuleService from "../modules/content/service"

import { isSingleEmail } from "../lib/email/escape"

export const APPOINTMENT_REQUESTED = "rr.appointment.requested"

/**
 * Tells the staff inbox about a new appointment request and confirms it to the person who sent it. The
 * confirmation repeats only what they typed and leaves their message out, and each request sends one.
 */
export default async function appointmentEmail({ event, container }: SubscriberArgs<{ id: string }>) {
  const inboxes = await staffRecipients(container)
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const content: ContentModuleService = container.resolve(CONTENT_MODULE)
  const [appt] = await content.listAppointments({ id: event.data.id } as any)
  if (!appt) return
  const a = appt as any
  let piece: string | null = null
  let pieceTitle: string | null = null
  if (a.product_id) {
    const query = container.resolve(ContainerRegistrationKeys.QUERY)
    const { data } = await query.graph({ entity: "product", fields: ["title", "handle"], filters: { id: a.product_id } })
    pieceTitle = data[0] ? String((data[0] as any).title) : null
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
  const confirmation = appointmentConfirmation(toEmailLocale(a.locale), { name: a.name, kind: a.kind, preferredDate: a.preferred_date ?? null, piece: pieceTitle }, brand())
  try {
    await sendAll([
      ...inboxes.map((to) => () => sendEmail(container, {
        to,
        template: "appointment-staff",
        rendered,
        idempotencyKey: `appointment-staff-${a.id}-${to}`,
        resource: { id: a.id, type: "appointment" },
      })),
      ...(isSingleEmail(a.email) ? [() => sendEmail(container, {
        to: String(a.email).trim(),
        template: "appointment-customer",
        rendered: confirmation,
        idempotencyKey: `appointment-customer-${a.id}`,
        resource: { id: a.id, type: "appointment" },
      })] : []),
    ])
  } catch (e) {
    logger.error(`Appointment notice ${a.id}: ${(e as Error).message}`)
    throw e
  }
}

export const config: SubscriberConfig = { event: APPOINTMENT_REQUESTED }
