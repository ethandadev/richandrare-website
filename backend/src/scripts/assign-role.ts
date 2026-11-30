import type { ExecArgs } from "@medusajs/framework/types"
import { Modules } from "@medusajs/framework/utils"
import { STAFF_MODULE } from "../modules/staff"

/**
 * Give an admin user a staff role from the command line. Used once to make the
 * first owner; after that the owner manages roles in the admin.
 *
 *   npx medusa exec ./src/scripts/assign-role.ts owner@example.com owner
 */
export default async function assignRole({ container, args }: ExecArgs) {
  const [email, role] = args
  if (!email || !["owner", "manager", "sales", "editor"].includes(role)) {
    throw new Error("Usage: assign-role.ts <email> <owner|manager|sales|editor>")
  }
  const users = container.resolve(Modules.USER)
  const [user] = await users.listUsers({ email })
  if (!user) throw new Error(`No admin user with email ${email}`)
  const staff: any = container.resolve(STAFF_MODULE)
  const [existing] = await staff.listStaffRoles({ user_id: user.id })
  if (existing) await staff.updateStaffRoles({ id: existing.id, role })
  else await staff.createStaffRoles({ user_id: user.id, role })
  console.log(`${email} is now ${role}`)
}
