import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { Modules } from "@medusajs/framework/utils"
import { STAFF_MODULE } from "../../../modules/staff"
import type StaffModuleService from "../../../modules/staff/service"

/** Every admin user with their role (null = no access yet). Owner only. */
export async function GET(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const users = req.scope.resolve(Modules.USER)
  const staff: StaffModuleService = req.scope.resolve(STAFF_MODULE)
  const [all, roles] = await Promise.all([users.listUsers({}, { take: 500 }), staff.listStaffRoles({}, { take: 500 })])
  const byUser = new Map(roles.map((r) => [r.user_id, r.role]))
  res.json({
    staff: all.map((u) => ({
      user_id: u.id,
      email: u.email,
      first_name: u.first_name,
      last_name: u.last_name,
      role: byUser.get(u.id) ?? null,
      is_me: u.id === req.auth_context.actor_id,
    })),
  })
}
