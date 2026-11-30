import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { Modules } from "@medusajs/framework/utils"
import { z } from "@medusajs/framework/zod"
import { STAFF_MODULE } from "../../../../modules/staff"
import type StaffModuleService from "../../../../modules/staff/service"
import { forgetStaffRole } from "../../../../lib/staff-guard"

export const AdminStaffRoleSchema = z.object({
  role: z.enum(["owner", "manager", "sales", "editor"]).nullable(),
})

/** Give a staff member a role, or remove their access with role: null. */
export async function POST(req: AuthenticatedMedusaRequest<z.infer<typeof AdminStaffRoleSchema>>, res: MedusaResponse) {
  const userId = req.params.user_id
  const { role } = req.validatedBody
  const users = req.scope.resolve(Modules.USER)
  await users.retrieveUser(userId)
  const staff: StaffModuleService = req.scope.resolve(STAFF_MODULE)

  const [current] = await staff.listStaffRoles({ user_id: userId }, { take: 1 })
  if (current?.role === "owner" && role !== "owner") {
    const owners = await staff.listStaffRoles({ role: "owner" })
    if (owners.length <= 1) {
      return res.status(400).json({ type: "invalid_data", message: "The shop needs at least one owner. Make someone else owner first." })
    }
  }

  if (role === null) {
    if (current) await staff.deleteStaffRoles([current.id])
  } else if (current) {
    await staff.updateStaffRoles({ id: current.id, role })
  } else {
    await staff.createStaffRoles({ user_id: userId, role })
  }
  forgetStaffRole(userId)
  res.json({ user_id: userId, role })
}
