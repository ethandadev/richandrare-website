import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { MedusaError, Modules } from "@medusajs/framework/utils"
import { z } from "@medusajs/framework/zod"
import { JEWELLERY_MODULE } from "../../../../modules/jewellery"
import type JewelleryModuleService from "../../../../modules/jewellery/service"
import { revalidateStorefront } from "../../../../lib/revalidate"

export const AdminPieceSchema = z.object({
  item_number: z.string().max(40).nullable().optional(),
  family: z.enum(["rich", "rare"]).optional(),
  metal: z.string().max(200).nullable().optional(),
  stones: z.string().max(1000).nullable().optional(),
  stone_details: z.string().max(1000).nullable().optional(),
  certificate: z.string().max(500).nullable().optional(),
  dimensions: z.string().max(300).nullable().optional(),
  care: z.string().max(1000).nullable().optional(),
  gold_weight_g: z.number().min(0).max(5000).nullable().optional(),
  lead_time_min_weeks: z.number().int().min(0).max(52).optional(),
  lead_time_max_weeks: z.number().int().min(0).max(52).optional(),
  price_on_request: z.boolean().optional(),
  contains_antique: z.boolean().optional(),
  appointment_only: z.boolean().optional(),
  photos_are_placeholders: z.boolean().optional(),
  model_3d_url: z.string().url().max(2000).nullable().optional(),
  // Ticking this stamps who signed off and when; it cannot be set by hand.
  model_3d_sign_off: z.boolean().optional(),
})

async function ensureProduct(req: AuthenticatedMedusaRequest, id: string) {
  const products = req.scope.resolve(Modules.PRODUCT)
  await products.retrieveProduct(id).catch(() => {
    throw new MedusaError(MedusaError.Types.NOT_FOUND, "Product not found")
  })
}

export async function GET(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const jewellery: JewelleryModuleService = req.scope.resolve(JEWELLERY_MODULE)
  const [piece] = await jewellery.listPieces({ product_id: req.params.product_id }, { take: 1 })
  res.json({ piece: piece ?? null })
}

export async function POST(req: AuthenticatedMedusaRequest<z.infer<typeof AdminPieceSchema>>, res: MedusaResponse) {
  const productId = req.params.product_id
  await ensureProduct(req, productId)
  const { model_3d_sign_off, ...data } = req.validatedBody
  if (data.lead_time_min_weeks !== undefined && data.lead_time_max_weeks !== undefined && data.lead_time_min_weeks > data.lead_time_max_weeks) {
    return res.status(400).json({ type: "invalid_data", message: "The shortest lead time cannot be longer than the longest." })
  }
  const jewellery: JewelleryModuleService = req.scope.resolve(JEWELLERY_MODULE)
  const [existing] = await jewellery.listPieces({ product_id: productId }, { take: 1 })

  const update: Record<string, unknown> = { ...data }
  if (model_3d_sign_off === true) {
    const users = req.scope.resolve(Modules.USER)
    const me = await users.retrieveUser(req.auth_context.actor_id)
    update.model_3d_signed_off_by = me.email
    update.model_3d_signed_off_at = new Date()
  } else if (model_3d_sign_off === false || data.model_3d_url !== undefined) {
    // A new or withdrawn model needs a fresh sign-off.
    update.model_3d_signed_off_by = null
    update.model_3d_signed_off_at = null
  }

  let piece
  if (existing) {
    piece = await jewellery.updatePieces({ id: existing.id, ...update })
  } else {
    piece = await jewellery.createPieces({ product_id: productId, ...update } as any)
    const link = req.scope.resolve("link")
    await link.create({ [Modules.PRODUCT]: { product_id: productId }, [JEWELLERY_MODULE]: { piece_id: piece.id } })
  }
  revalidateStorefront(["products"])
  res.json({ piece })
}
