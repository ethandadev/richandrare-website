import { MedusaService } from "@medusajs/framework/utils"
import StaffRole from "./models/staff-role"
import AuditEntry from "./models/audit-entry"

class StaffModuleService extends MedusaService({ StaffRole, AuditEntry }) {}

export default StaffModuleService
