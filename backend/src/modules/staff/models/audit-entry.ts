import { model } from "@medusajs/framework/utils"

/**
 * Every change made through the admin: who, what, when, and whether it went through.
 * It grows with every staff action and the admin lists it newest first, filtered by
 * person or refusals, hence the indexes.
 */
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
}).indexes([
  { on: ["created_at"], where: "deleted_at IS NULL" },
  { on: ["actor_email", "created_at"], where: "deleted_at IS NULL" },
])

export default AuditEntry
