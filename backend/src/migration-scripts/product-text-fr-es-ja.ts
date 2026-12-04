import type { ExecArgs } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"
import { JEWELLERY_MODULE } from "../modules/jewellery"
import { PRODUCT_DRAFTS } from "../scripts/data/product-translations"
import { revalidateStorefront } from "../lib/revalidate"

const LOCALES = [["fr", "fr-FR"], ["es", "es-ES"], ["ja", "ja-JP"]] as const

/**
 * Adds machine drafted French, Spanish and Japanese names, descriptions, metals and stones to the pieces on sale.
 * Only empty fields are filled, so nothing staff have written is replaced, and a piece whose English name has
 * changed since the draft was written is skipped. Staff proofread the drafts in the admin.
 */
export default async function productTextFrEsJa({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const query: any = container.resolve(ContainerRegistrationKeys.QUERY)
  const translation: any = container.resolve(Modules.TRANSLATION)
  const jewellery: any = container.resolve(JEWELLERY_MODULE)

  /** Writes the given fields into one record's translation for a language, keeping any field already filled. */
  const fill = async (reference: string, referenceId: string, code: string, fields: Record<string, string>) => {
    const [existing] = await translation.listTranslations({ reference_id: referenceId, locale_code: code })
    const before: Record<string, string> = { ...(existing?.translations ?? {}) }
    const after = { ...before }
    for (const [k, v] of Object.entries(fields)) if (!after[k]) after[k] = v
    if (JSON.stringify(before) === JSON.stringify(after)) return false
    if (existing) await translation.updateTranslations({ id: existing.id, translations: after })
    else await translation.createTranslations([{ reference, reference_id: referenceId, locale_code: code, translations: after }])
    return true
  }

  let done = 0, skipped = 0
  for (const [handle, draft] of Object.entries(PRODUCT_DRAFTS)) {
    const { data } = await query.graph({ entity: "product", fields: ["id", "title"], filters: { handle } })
    const product = data[0]
    if (!product || product.title !== draft.en) { skipped++; logger.info(`Skipped ${handle}: not found or renamed`); continue }
    const [piece] = await jewellery.listPieces({ product_id: product.id }, { take: 1 })
    let changed = false
    for (const [key, code] of LOCALES) {
      if (await fill("product", product.id, code, draft[key])) changed = true
      if (piece) {
        const fields: Record<string, string> = { metal: draft.metal[key] }
        if (draft.stones) fields.stones = draft.stones[key]
        if (await fill("piece", piece.id, code, fields)) changed = true
      }
    }
    if (changed) done++
  }
  await revalidateStorefront(["products"])
  logger.info(`French, Spanish and Japanese product text: ${done} piece(s) filled, ${skipped} skipped`)
}
