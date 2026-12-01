import { model } from "@medusajs/framework/utils"

const Appointment = model.define("appointment_request", {
  id: model.id({ prefix: "appt" }).primaryKey(),
  name: model.text(),
  email: model.text(),
  phone: model.text().nullable(),
  preferred_contact: model.enum(["email", "phone", "whatsapp", "wechat"]).default("email"),
  boutique_handle: model.text().nullable(),
  // "boutique" visit or "video" call for buyers abroad.
  kind: model.enum(["boutique", "video", "enquiry"]).default("boutique"),
  product_id: model.text().nullable(),
  preferred_date: model.text().nullable(),
  message: model.text().nullable(),
  locale: model.text().nullable(),
  status: model.enum(["new", "contacted", "booked", "closed"]).default("new"),
  staff_note: model.text().nullable(),
})
  // The admin lists requests newest first, optionally only one status.
  .indexes([
    { on: ["created_at"], where: "deleted_at IS NULL" },
    { on: ["status", "created_at"], where: "deleted_at IS NULL" },
  ])

export default Appointment
