import type { MedusaNextFunction, MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { Modules } from "@medusajs/framework/utils"
import { STAFF_MODULE } from "../modules/staff"
import type StaffModuleService from "../modules/staff/service"
import { decide, normalizePath, type StaffRole } from "./permissions"
import { clientIp } from "./rate-limit"

const cache = new Map<string, { role?: StaffRole; email?: string; at: number }>()
const TTL = 30_000

export function forgetStaffRole(userId: string) {
  cache.delete(userId)
}

async function lookup(req: MedusaRequest, userId: string) {
  const hit = cache.get(userId)
  if (hit && Date.now() - hit.at < TTL) return hit
  const staff: StaffModuleService = req.scope.resolve(STAFF_MODULE)
  const [row] = await staff.listStaffRoles({ user_id: userId }, { take: 1 })
  let email: string | undefined
  try {
    const users = req.scope.resolve(Modules.USER)
    email = (await users.retrieveUser(userId)).email
  } catch {
    email = undefined
  }
  const entry = { role: row?.role as StaffRole | undefined, email, at: Date.now() }
  cache.set(userId, entry)
  return entry
}

const SECRET_KEYS = /pass|token|secret|api_?key|card/i

function sanitize(value: unknown, depth = 0): unknown {
  if (depth > 5) return "…"
  if (Array.isArray(value)) return value.slice(0, 20).map((v) => sanitize(v, depth + 1))
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {}
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      out[k] = SECRET_KEYS.test(k) ? "[hidden]" : sanitize(v, depth + 1)
    }
    return out
  }
  if (typeof value === "string" && value.length > 300) return value.slice(0, 300) + "…"
  return value
}

/**
 * Runs after Medusa's own authentication on every /admin route. Checks the
 * staff role and writes every change (and every refused attempt) to the audit log.
 */
export async function staffGuard(req: MedusaRequest, res: MedusaResponse, next: MedusaNextFunction) {
  const auth = (req as any).auth_context as { actor_id?: string; actor_type?: string } | undefined
  const path = req.originalUrl || req.url
  if (normalizePath(path) === "/admin/invites/accept") return next()
  if (!auth?.actor_id || auth.actor_type !== "user") {
    return res.status(401).json({ type: "unauthorized", message: "Please sign in." })
  }

  const who = await lookup(req, auth.actor_id)
  const decision = decide({ role: who.role, method: req.method, path, actorId: auth.actor_id, body: req.body, query: req.query })
  const isWrite = !["GET", "HEAD", "OPTIONS"].includes(req.method)

  const log = (status: number, allowed: boolean) => {
    if (!isWrite && allowed) return
    const staff: StaffModuleService = req.scope.resolve(STAFF_MODULE)
    staff
      .createAuditEntries({
        actor_id: auth.actor_id,
        actor_email: who.email ?? null,
        role: who.role ?? null,
        method: req.method,
        path: path.split("?")[0].slice(0, 500),
        status,
        allowed,
        ip: clientIp(req),
        summary: sanitize(req.body) as Record<string, unknown>,
      })
      .catch(() => undefined)
  }

  if (!decision.allowed) {
    log(403, false)
    return res.status(403).json({ type: "not_allowed", message: decision.reason })
  }
  if (isWrite) res.on("finish", () => log(res.statusCode, true))
  ;(req as any).staff_role = who.role
  next()
}
