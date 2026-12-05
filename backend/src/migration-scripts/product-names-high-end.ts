import type { ExecArgs } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"
import { PRODUCT_NAMES } from "../scripts/data/product-names"
import { PRODUCT_DRAFTS } from "../scripts/data/product-translations"
import { revalidateStorefront } from "../lib/revalidate"

const CODES = ["zh-HK", "zh-CN", "fr-FR", "es-ES", "ja-JP"] as const
const DRAFT_KEY: Record<string, "fr" | "es" | "ja"> = { "fr-FR": "fr", "es-ES": "es", "ja-JP": "ja" }

/**
 * Gives the pieces on sale their shop names in all six languages. A piece is only renamed while its English name is
 * still the one it had before, so a name staff have changed is kept. French, Spanish and Japanese names are
 * replaced only when empty or still the machine draft; Chinese names are replaced with the approved ones.
 */
export default async function productNamesHighEnd({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const query: any = container.resolve(ContainerRegistrationKeys.QUERY)
  const productModule: any = container.resolve(Modules.PRODUCT)
  const translation: any = container.resolve(Modules.TRANSLATION)

  let renamed = 0, skipped = 0
  for (const [handle, n] of Object.entries(PRODUCT_NAMES)) {
    const { data } = await query.graph({ entity: "product", fields: ["id", "title"], filters: { handle } })
    const product = data[0]
    if (!product || (product.title !== n.from && product.title !== n.en)) { skipped++; logger.info(`Skipped ${handle}: not found or renamed by staff`); continue }
    if (product.title !== n.en) await productModule.updateProducts(product.id, { title: n.en })
    for (const code of CODES) {
      const [existing] = await translation.listTranslations({ reference_id: product.id, locale_code: code })
      const before: Record<string, string> = { ...(existing?.translations ?? {}) }
      const draftKey = DRAFT_KEY[code]
      const draftTitle = draftKey ? (PRODUCT_DRAFTS[handle] as any)?.[draftKey]?.title : undefined
      const replaceable = !before.title || !draftKey || before.title === draftTitle
      if (!replaceable) continue
      const after = { ...before, title: n[code] }
      if (existing) await translation.updateTranslations({ id: existing.id, translations: after })
      else await translation.createTranslations([{ reference: "product", reference_id: product.id, locale_code: code, translations: after }])
    }
    renamed++
  }
  await revalidateStorefront(["products"])
  logger.info(`Product names: ${renamed} renamed, ${skipped} skipped`)
}
