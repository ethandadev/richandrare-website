import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { MedusaError } from "@medusajs/framework/utils"
import { CONTENT_MODULE } from "../../../../modules/content"
import { contentType } from "../../../../lib/content-types"
import { revalidateStorefront } from "../../../../lib/revalidate"
import type { StaffRole } from "../../../../lib/permissions"
import { settingsRefusal } from "../../../../lib/settings-guard"

function typeOrThrow(key: string) {
  const t = contentType(key)
  if (!t) throw new MedusaError(MedusaError.Types.NOT_FOUND, "Unknown content type")
  return t
}

export async function GET(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const t = typeOrThrow(req.params.type)
  const service: any = req.scope.resolve(CONTENT_MODULE)
  const take = Math.min(Number(req.query.limit) || 100, 200)
  const skip = Math.max(Number(req.query.offset) || 0, 0)
  const order = "rank" in t.schema.shape ? { rank: "ASC" } : { created_at: "ASC" }
  const [items, count] = await service[t.list]({}, { take, skip, order })
  res.json({ items, count, limit: take, offset: skip, entity: t.entity })
}

export async function POST(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const t = typeOrThrow(req.params.type)
  const parsed = t.schema.safeParse(req.body)
  if (!parsed.success) {
    // "fields" lets the admin mark each box that was refused, in the staff member's language.
    const issues = parsed.error.issues as any[]
    return res.status(400).json({
      type: "invalid_data",
      message: issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; "),
      fields: issues.map((i) => ({ key: String(i.path[0] ?? ""), code: i.code, max: i.code === "too_big" ? Number(i.maximum) : undefined })),
    })
  }
  if (req.params.type === "settings") {
    const message = settingsRefusal({ role: (req as any).staff_role as StaffRole | undefined, action: "create", body: parsed.data })
    if (message) return res.status(403).json({ type: "not_allowed", message })
  }
  const service: any = req.scope.resolve(CONTENT_MODULE)
  const item = await service[t.create](parsed.data)
  revalidateStorefront(["content"])
  res.status(201).json({ item })
}
