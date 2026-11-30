import { model } from "@medusajs/framework/utils"

/** Every change made through the admin: who, what, when, and whether it went through. */
const AuditEntry = model.define("audit_entry", {
  id: model.id({ prefix: "audit" }).primaryKey(),
  actor_id: model.text().nullable(),
  actor_email: model.text().nullable(),
  role: model.text().nullable(),
  method: model.text(),
  path: model.text(),
  status: model.number(),
  allowed: model.boolean().default(true),
  ip: model.text().nullable(),
  summary: model.json().nullable(),
})

export default AuditEntry
