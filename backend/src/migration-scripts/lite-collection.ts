import type { ExecArgs } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"
import { CONTENT_MODULE } from "../modules/content"
import { revalidateStorefront } from "../lib/revalidate"

const TITLES = { "zh-HK": "Lite 系列", "zh-CN": "Lite 系列", "fr-FR": "Lite", "es-ES": "Lite", "ja-JP": "Lite" }
const STORY = {
  en: "Necklaces of coloured natural stones, light to wear every day.",
  "zh-HK": "以彩色天然石製成的項鏈，輕巧，適合日常佩戴。",
  "zh-CN": "以彩色天然石制成的项链，轻巧，适合日常佩戴。",
  "fr-FR": "Des colliers de pierres naturelles colorées, légers à porter au quotidien.",
  "es-ES": "Collares de piedras naturales de colores, ligeros para llevar cada día.",
  "ja-JP": "色とりどりの天然石のネックレス。軽やかで、毎日つけられます。",
}

/**
 * Adds the Lite collection (Ethan's mother, 2026-12-05): a collection with its story and names in six languages, and
 * the lite-* pieces moved into it. It shows in the Jewellery menu from the collection list, with no picture until
 * staff add one under Website > Collections. Safe to run twice; a piece staff put in another collection stays there.
 */
export default async function liteCollection({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const query: any = container.resolve(ContainerRegistrationKeys.QUERY)
  const productModule: any = container.resolve(Modules.PRODUCT)
  const translation: any = container.resolve(Modules.TRANSLATION)
  const content: any = container.resolve(CONTENT_MODULE)

  const setTranslation = async (reference: string, id: string, code: string, fields: Record<string, string>) => {
    const [existing] = await translation.listTranslations({ reference_id: id, locale_code: code })
    if (existing) await translation.updateTranslations({ id: existing.id, translations: { ...existing.translations, ...fields } })
    else await translation.createTranslations([{ reference, reference_id: id, locale_code: code, translations: fields }])
  }

  let [coll] = await productModule.listProductCollections({ handle: "lite" })
  if (!coll) {
    const all = await productModule.listProductCollections({}, { take: 100 })
    const rank = all.reduce((m: number, c: any) => Math.max(m, Number(c.metadata?.rank ?? 0)), 0) + 1
    ;[coll] = await productModule.createProductCollections([{ title: "Lite", handle: "lite", metadata: { family: "rich", rank } }])
    for (const [code, title] of Object.entries(TITLES)) await setTranslation("product_collection", coll.id, code, { title })
  }

  const [story] = await content.listCollectionStories({ collection_handle: "lite" })
  if (!story) {
    const all = await content.listCollectionStories({})
    const rank = all.reduce((m: number, s: any) => Math.max(m, s.rank ?? 0), 0) + 1
    const created = await content.createCollectionStories({ collection_handle: "lite", family: "rich", story: STORY.en, is_placeholder: true, rank })
    for (const code of Object.keys(TITLES)) await setTranslation("collection_story", created.id, code, { story: STORY[code as keyof typeof STORY] })
  }

  const { data } = await query.graph({ entity: "product", fields: ["id", "handle", "collection_id"], filters: {} })
  let moved = 0
  for (const p of data) {
    if (!String(p.handle).startsWith("lite-") || p.collection_id) continue
    await productModule.updateProducts(p.id, { collection_id: coll.id })
    moved++
  }
  await revalidateStorefront(["products", "content", "collections"])
  logger.info(`Lite collection ready: ${moved} piece(s) moved in`)
}
