import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { JEWELLERY_MODULE } from "../../../modules/jewellery"
import type JewelleryModuleService from "../../../modules/jewellery/service"
import { translate } from "../../../lib/locale"

const PUBLIC_FIELDS = [
  "id", "product_id", "item_number", "family", "metal", "stones", "stone_details", "certificate", "dimensions", "care",
  "gold_weight_g", "lead_time_min_weeks", "lead_time_max_weeks", "price_on_request",
  "contains_antique", "appointment_only", "photos_are_placeholders", "model_3d_url", "model_3d_signed_off_at",
] as const

/** Jewellery facts for up to 100 products. A 3D model is only returned once staff have signed it off. */
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const raw = req.query.product_id
  const ids = (Array.isArray(raw) ? raw : raw ? String(raw).split(",") : [])
    .map(String)
    .filter((id) => /^prod_[A-Za-z0-9]+$/.test(id))
    .slice(0, 100)
  if (!ids.length) return res.json({ pieces: [] })
  const jewellery: JewelleryModuleService = req.scope.resolve(JEWELLERY_MODULE)
  const pieces = await jewellery.listPieces({ product_id: ids }, { select: [...PUBLIC_FIELDS] as any })
  for (const p of pieces as any[]) {
    if (!p.model_3d_signed_off_at) p.model_3d_url = null
  }
  await translate(req, pieces)
  res.json({ pieces })
}
