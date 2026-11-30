import { model } from "@medusajs/framework/utils"

/**
 * One role per admin user. A user with no row can do nothing in the admin
 * apart from reading their own profile (fail closed).
 */
const StaffRole = model
  .define("staff_role", {
    id: model.id({ prefix: "srole" }).primaryKey(),
    user_id: model.text(),
    role: model.enum(["owner", "manager", "sales", "editor"]),
  })
  .indexes([{ on: ["user_id"], unique: true, where: "deleted_at IS NULL" }])

export default StaffRole
