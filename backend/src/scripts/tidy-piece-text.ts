import fs from "fs"
import path from "path"
import { ExecArgs } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"
import { updateProductsWorkflow } from "@medusajs/medusa/core-flows"
import { JEWELLERY_MODULE } from "../modules/jewellery"
import { revalidateStorefront } from "../lib/revalidate"
import { COLLECTIONS } from "./data/site-content"
import { draftDescription, draftStones, METALS, OTHER_LOCALES, pieceTitle } from "./data/piece-words"

/**
 * One-off tidy for a shop seeded before the public text existed (new shops get it from the seed):
 * - replaces draft descriptions, metal and stones that still hold cataloguing notes with their public versions;
 * - adds piece names and metal in the five other languages where none exist yet;
 * - adds draft translations of the descriptions and stones (data/piece-text-tr.json) where none exist yet.
 * Anything staff have already edited is left alone. Safe to run more than once.
 *
 *   npx medusa exec ./src/scripts/tidy-piece-text.ts            # change
 *   npx medusa exec ./src/scripts/tidy-piece-text.ts dry-run    # list only
 */
export default async function tidyPieceText({ container, args }: ExecArgs) {
  const dryRun = (args ?? []).includes("dry-run")
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const translation: any = container.resolve(Modules.TRANSLATION)
  const jewellery: any = container.resolve(JEWELLERY_MODULE)
  const catalog = JSON.parse(fs.readFileSync(path.join(__dirname, "data", "catalog.json"), "utf8")).products as any[]

  const { data: products } = await query.graph({
    entity: "product",
    fields: ["id", "handle", "description", "piece.id", "piece.metal", "piece.stones"],
    filters: { handle: catalog.map((p) => `${p.collection ?? "rr"}-${p.slug}`) },
  })
  const byHandle = new Map(products.map((p: any) => [p.handle, p]))
  const ids = products.flatMap((p: any) => [p.id, p.piece?.id].filter(Boolean))
  const existing = await translation.listTranslations({ reference_id: ids }, { take: 10000 })
  const has = (id: string, locale: string, field: string) =>
    existing.some((t: any) => t.reference_id === id && t.locale_code === locale && t.translations?.[field])

  const count = { descriptions: 0, details: 0, names: 0, metals: 0, drafts: 0 }
  // Every field for one record and language goes into one row, new or merged.
  const pending = new Map<string, { reference: string; id: string; locale: string; row?: any; fields: Record<string, string> }>()
  const addField = (reference: string, id: string, locale: string, field: string, value: string) => {
    const key = `${id}|${locale}`
    const entry = pending.get(key) ?? {
      reference, id, locale, fields: {},
      row: existing.find((t: any) => t.reference_id === id && t.locale_code === locale),
    }
    entry.fields[field] = value
    pending.set(key, entry)
  }

  for (const item of catalog) {
    const product: any = byHandle.get(`${item.collection ?? "rr"}-${item.slug}`)
    if (!product) continue
    if (item.description_web && product.description === item.description_draft) {
      count.descriptions++
      if (!dryRun) {
        await updateProductsWorkflow(container).run({ input: { selector: { id: product.id }, update: { description: item.description_web } } })
      }
    }
    const piece = product.piece
    const update: Record<string, string | null> = {}
    if ("metal_web" in item && piece && piece.metal === item.metal_draft) update.metal = item.metal_web
    if ("stones_web" in item && piece && piece.stones === item.stones_draft) update.stones = item.stones_web
    if (Object.keys(update).length) {
      count.details++
      if (!dryRun) await jewellery.updatePieces({ id: piece.id, ...update })
    }

    const coll = COLLECTIONS.find((c) => c.handle === item.collection)
    const metal = update.metal !== undefined ? update.metal : piece?.metal
    for (const locale of OTHER_LOCALES) {
      const title = pieceTitle(locale, item.noun, coll)
      if (title && !has(product.id, locale, "title")) { addField("product", product.id, locale, "title", title); count.names++ }
      if (piece && metal && METALS[metal] && !has(piece.id, locale, "metal")) {
        addField("piece", piece.id, locale, "metal", METALS[metal][locale]); count.metals++
      }
      // Drafts only where the English is still the public text (staff edits have no draft to match).
      const description = item.description_web && (product.description === item.description_web || product.description === item.description_draft) ? draftDescription(locale, item.description_web) : null
      if (description && !has(product.id, locale, "description")) { addField("product", product.id, locale, "description", description); count.drafts++ }
      const stonesNow = update.stones !== undefined ? update.stones : piece?.stones
      const stones = piece && "stones_web" in item && stonesNow === item.stones_web ? draftStones(locale, item.stones_web) : null
      if (stones && !has(piece.id, locale, "stones")) { addField("piece", piece.id, locale, "stones", stones); count.drafts++ }
    }
  }

  if (!dryRun) {
    const rows = [...pending.values()].filter((e) => !e.row)
      .map((e) => ({ reference: e.reference, reference_id: e.id, locale_code: e.locale, translations: e.fields }))
    if (rows.length) await translation.createTranslations(rows)
    for (const e of pending.values()) {
      if (e.row) await translation.updateTranslations({ id: e.row.id, translations: { ...e.row.translations, ...e.fields } })
    }
    // A script exits as soon as it returns, so wait for the storefront to hear about it.
    await revalidateStorefront(["products"])
  }
  logger.info(
    `${dryRun ? "Would change" : "Changed"}: ${count.descriptions} descriptions, ${count.details} metal or stones, ` +
      `${count.names} names, ${count.metals} metal lines and ${count.drafts} draft descriptions and stones in other languages.`
  )
}
