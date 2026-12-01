import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { MedusaError } from "@medusajs/framework/utils"
import { CONTENT_MODULE } from "../../../../../modules/content"
import { contentType } from "../../../../../lib/content-types"
import { revalidateStorefront } from "../../../../../lib/revalidate"

function typeOrThrow(key: string) {
  const t = contentType(key)
  if (!t) throw new MedusaError(MedusaError.Types.NOT_FOUND, "Unknown content type")
  return t
}

export async function GET(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const t = typeOrThrow(req.params.type)
  const service: any = req.scope.resolve(CONTENT_MODULE)
  const item = await service[t.retrieve](req.params.id)
  res.json({ item, entity: t.entity })
}

export async function POST(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const t = typeOrThrow(req.params.type)
  const parsed = (t.schema as any).partial().safeParse(req.body)
  if (!parsed.success) {
    // "fields" lets the admin mark each box that was refused, in the staff member's language.
    const issues = parsed.error.issues as any[]
    return res.status(400).json({
      type: "invalid_data",
      message: issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; "),
      fields: issues.map((i) => ({ key: String(i.path[0] ?? ""), code: i.code, max: i.code === "too_big" ? Number(i.maximum) : undefined })),
    })
  }
  const service: any = req.scope.resolve(CONTENT_MODULE)
  await service[t.retrieve](req.params.id)
  const item = await service[t.update]({ id: req.params.id, ...parsed.data })
  revalidateStorefront(["content"])
  res.json({ item })
}

export async function DELETE(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const t = typeOrThrow(req.params.type)
  const service: any = req.scope.resolve(CONTENT_MODULE)
  await service[t.remove]([req.params.id])
  revalidateStorefront(["content"])
  res.json({ id: req.params.id, deleted: true })
}
