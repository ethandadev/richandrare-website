import type { ExecArgs } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, Modules, ProductStatus } from "@medusajs/framework/utils"
import {
  createAndLinkProductOptionsToProductWorkflow,
  createInventoryLevelsWorkflow,
  createProductVariantsWorkflow,
  createProductsWorkflow,
  deleteProductVariantsWorkflow,
  updateInventoryLevelsWorkflow,
  updateProductVariantsWorkflow,
  updateProductsWorkflow,
} from "@medusajs/medusa/core-flows"
import crypto from "crypto"
import fs from "fs"
import path from "path"
import { JEWELLERY_MODULE } from "../../modules/jewellery"
import { STAFF_MODULE } from "../../modules/staff"
import { revalidateStorefront } from "../../lib/revalidate"
import { parseSheet, type Row, type SheetIssue } from "./sheet"
import { nameInventoryItems } from "./inventory-titles"

/**
 * Loads the catalogue spreadsheet (see build-template.py) into Medusa.
 *
 *   npx medusa exec ./src/scripts/catalogue/import-catalogue.ts <file.xlsx> [photos=<官网图1 folder>] [dry-run] [only=handle,handle]
 *
 * Safe to run again and again: pieces are matched by web handle, an empty cell
 * leaves the website's value alone, and photos are only uploaded when a file
 * has changed. Any error in the sheet stops the run before anything is written.
 */

const IMAGE_EXT = new Set([".jpg", ".jpeg", ".png", ".webp"])
const MIME: Record<string, string> = { ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp" }
const ONE_SIZE = "Standard"

type Args = { file: string; photos?: string; dryRun: boolean; only?: Set<string> }

function parseArgs(argv: string[]): Args {
  const out: Args = { file: "", dryRun: false }
  for (const a of argv) {
    // medusa exec refuses --flags, so options are written as dry-run, photos=<dir>, only=<handles>.
    if (a === "dry-run") out.dryRun = true
    else if (a.startsWith("photos=")) out.photos = a.slice("photos=".length)
    else if (a.startsWith("only=")) out.only = new Set(a.slice("only=".length).split(",").map((s) => s.trim()))
    else if (!out.file) out.file = a
    else throw new Error(`Unknown option "${a}"`)
  }
  if (!out.file) throw new Error("Usage: import-catalogue.ts <file.xlsx> [photos=<dir>] [dry-run] [only=handle,handle]")
  return out
}

/** Photo files in a folder, in the order the photographer numbered them (12239-1, 12239-2 ...). */
export function listPhotos(dir: string): string[] {
  const files = fs
    .readdirSync(dir)
    .filter((f) => !f.startsWith(".") && IMAGE_EXT.has(path.extname(f).toLowerCase()))
  const num = (f: string) => {
    const m = path.parse(f).name.match(/(\d+)\D*$/)
    return m ? parseInt(m[1], 10) : 0
  }
  return files.sort((a, b) => num(a) - num(b) || a.localeCompare(b))
}

export default async function importCatalogue({ container, args }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const link = container.resolve(ContainerRegistrationKeys.LINK)
  const productModule = container.resolve(Modules.PRODUCT)
  const translation: any = container.resolve(Modules.TRANSLATION)
  const fileModule = container.resolve(Modules.FILE)
  const storeModule = container.resolve(Modules.STORE)
  const salesChannels = container.resolve(Modules.SALES_CHANNEL)
  const fulfillment = container.resolve(Modules.FULFILLMENT)
  const jewellery: any = container.resolve(JEWELLERY_MODULE)

  const opts = parseArgs(args ?? [])
  const say = (msg: string) => logger.info(`${opts.dryRun ? "[dry run] " : ""}${msg}`)

  // ---- Read and check the whole sheet first ---------------------------------------
  const categories = await productModule.listProductCategories({}, { take: 1000 })
  const collections = await productModule.listProductCollections({}, { take: 1000 })
  const catId = new Map(categories.map((c) => [c.handle, c.id]))
  const collId = new Map(collections.map((c) => [c.handle, c.id]))

  const { rows, issues } = await parseSheet(opts.file, {
    categories: new Set(catId.keys()),
    collections: new Set(collId.keys()),
  })
  const selected = opts.only ? rows.filter((r) => opts.only!.has(r.handle)) : rows
  if (opts.photos) {
    for (const r of selected) {
      if (r.photo_folder && !fs.existsSync(path.join(opts.photos, r.photo_folder))) {
        issues.push({ row: r._row, column: "Photo folder", message: `Folder not found: ${r.photo_folder}` })
      }
    }
  }
  if (issues.length) {
    for (const i of issues) logger.error(`Row ${i.row}, ${i.column}: ${i.message}`)
    throw new Error(`${issues.length} problem(s) in the sheet. Nothing was imported.`)
  }

  say(`${selected.length} row(s) to check`)

  const [store] = await storeModule.listStores()
  const locationId: string | undefined = (store as any).default_location_id
  const [channel] = await salesChannels.listSalesChannels({ name: "Website" })
  const [profile] = await fulfillment.listShippingProfiles({ type: "default" })

  const totals = { created: 0, updated: 0, unchanged: 0, photos: 0 }

  for (const row of selected) {
    const changes: string[] = []
    let [product] = await productModule.listProducts({ handle: row.handle }, { relations: ["images"], take: 1 })

    // ---- Create a new piece ---------------------------------------------------------
    if (!product) {
      if (!row.title_en) {
        logger.error(`Row ${row._row}: ${row.handle} is new and needs a Name (EN). Skipped.`)
        continue
      }
      changes.push("new piece")
      if (!opts.dryRun) {
        const sizes = row.sizes ?? null
        const values = sizes && sizes.length ? sizes : [ONE_SIZE]
        const optionTitle = sizes && sizes.length ? "Size" : "Piece"
        const { result } = await createProductsWorkflow(container).run({
          input: {
            products: [
              {
                title: row.title_en,
                handle: row.handle,
                status: row.status === "draft" ? ProductStatus.DRAFT : ProductStatus.PUBLISHED,
                shipping_profile_id: profile?.id,
                sales_channels: channel ? [{ id: channel.id }] : [],
                metadata: { facts_draft: row.facts_checked !== true },
                options: [{ title: optionTitle, values }],
                variants: values.map((v) => ({
                  title: v,
                  sku: `RR-${row.handle}${values.length > 1 ? `-${v}` : ""}`.toUpperCase(),
                  options: { [optionTitle]: v },
                  manage_inventory: true,
                  allow_backorder: true,
                  prices: [],
                })),
              },
            ],
          },
        })
        product = { ...result[0], images: [] } as any
        await ensureStockLevels(product.id)
      }
      totals.created++
    }

    if (opts.dryRun && !product) {
      logger.info(`Row ${row._row} ${row.handle}: ${changes.join(", ")}`)
      continue
    }

    // ---- Product fields -------------------------------------------------------------
    const update: Record<string, any> = {}
    const meta = { ...(product.metadata ?? {}) }
    if (row.title_en && row.title_en !== product.title) update.title = row.title_en
    if (row.description_en !== undefined && row.description_en !== product.description) update.description = row.description_en
    if (row.status) {
      const s = row.status === "draft" ? ProductStatus.DRAFT : ProductStatus.PUBLISHED
      if (s !== product.status) update.status = s
    }
    if (row.collection !== undefined) {
      const id = row.collection ? collId.get(row.collection)! : null
      if (id !== (product.collection_id ?? null)) update.collection_id = id
    }
    if (row.categories) {
      const want = row.categories.map((h) => catId.get(h)!).sort()
      const { data } = await query.graph({ entity: "product", fields: ["categories.id"], filters: { id: product.id } })
      const have = (data[0]?.categories ?? []).map((c: any) => c.id).sort()
      if (want.join() !== have.join()) update.category_ids = want
    }
    if (row.facts_checked !== undefined && meta.facts_draft !== !row.facts_checked) {
      meta.facts_draft = !row.facts_checked
      update.metadata = meta
    }

    // ---- Photos ---------------------------------------------------------------------
    if (opts.photos && row.photo_folder) {
      const dir = path.join(opts.photos, row.photo_folder)
      const files = listPhotos(dir)
      const hashes = files.map((f) => crypto.createHash("sha256").update(fs.readFileSync(path.join(dir, f))).digest("hex"))
      const known: Record<string, string> = { ...((meta.photo_urls as any) ?? {}) }
      const before = ((meta.photo_sha256 as string[]) ?? []).join()
      if (files.length && hashes.join() !== before) {
        const fresh = files.filter((_, i) => !known[hashes[i]])
        changes.push(`photos (${fresh.length} new of ${files.length})`)
        if (!opts.dryRun) {
          for (const [i, f] of files.entries()) {
            if (known[hashes[i]]) continue
            const ext = path.extname(f).toLowerCase()
            const [up] = await fileModule.createFiles([
              {
                filename: `products/${row.handle}/${hashes[i].slice(0, 16)}${ext}`,
                mimeType: MIME[ext],
                content: fs.readFileSync(path.join(dir, f)).toString("base64"),
                access: "public",
              } as any,
            ])
            known[hashes[i]] = up.url
            totals.photos++
          }
          const urls = hashes.map((h) => known[h])
          update.images = urls.map((url) => ({ url }))
          update.thumbnail = urls[0]
          meta.photo_sha256 = hashes
          meta.photo_urls = Object.fromEntries(hashes.map((h) => [h, known[h]]))
          meta.photo_folder = row.photo_folder
          update.metadata = meta
        }
      }
    }

    const productFieldChanges = Object.keys(update).filter((k) => k !== "metadata" && k !== "images" && k !== "thumbnail")
    if (productFieldChanges.length) changes.push(...productFieldChanges)
    if (update.metadata && !changes.some((c) => c.startsWith("photos")) && !productFieldChanges.length) changes.push("facts checked")
    if (!opts.dryRun && Object.keys(update).length) {
      await updateProductsWorkflow(container).run({ input: { selector: { id: product.id }, update } })
    }

    // ---- Sizes, prices and stock ----------------------------------------------------
    if (row.sizes !== undefined) {
      const changed = await syncSizes(product.id, row.sizes ?? [], row.handle, opts.dryRun)
      if (changed) changes.push(`sizes (${changed})`)
    }
    let variants = await loadVariants(product.id)
    if (opts.dryRun && row.sizes !== undefined) {
      // Nothing was written, so check stock against the sizes the sheet asks for.
      const sizes = row.sizes?.length ? row.sizes : [ONE_SIZE]
      variants = sizes.map((size) => variants.find((v) => v.size === size) ?? { id: "", size, hkd: null, inventory_item_id: "new", stocked: null })
    }
    if (typeof row.price_hkd === "number") {
      const stale = variants.filter((v) => v.hkd !== row.price_hkd)
      if (stale.length) {
        changes.push(`price HK$${row.price_hkd}`)
        if (!opts.dryRun) {
          await updateProductVariantsWorkflow(container).run({
            input: { product_variants: stale.map((v) => ({ id: v.id, prices: [{ currency_code: "hkd", amount: row.price_hkd as number }] })) },
          })
          if (meta.sample_price) {
            delete meta.sample_price
            await updateProductsWorkflow(container).run({ input: { selector: { id: product.id }, update: { metadata: meta } } })
          }
        }
      }
    }
    if (row.stock !== undefined && locationId) {
      const want = stockFor(row.stock, variants)
      if (want.error) {
        logger.error(`Row ${row._row} ${row.handle}, Stock: ${want.error}`)
      } else {
        const updates = variants.filter((v) => v.inventory_item_id && want.qty.has(v.size) && want.qty.get(v.size) !== v.stocked)
        if (updates.length) {
          changes.push("stock")
          if (!opts.dryRun) {
            const missing = updates.filter((v) => v.stocked === null)
            const existing = updates.filter((v) => v.stocked !== null)
            if (missing.length) {
              await createInventoryLevelsWorkflow(container).run({
                input: { inventory_levels: missing.map((v) => ({ inventory_item_id: v.inventory_item_id!, location_id: locationId, stocked_quantity: want.qty.get(v.size)! })) },
              })
            }
            if (existing.length) {
              await updateInventoryLevelsWorkflow(container).run({
                input: { updates: existing.map((v) => ({ inventory_item_id: v.inventory_item_id!, location_id: locationId, stocked_quantity: want.qty.get(v.size)! })) },
              })
            }
          }
        }
      }
    }

    // ---- Stock item names (after renames and size changes) ---------------------------
    if (!opts.dryRun) await nameInventoryItems(container, [product.id])

    // ---- Jewellery details ----------------------------------------------------------
    let [piece] = await jewellery.listPieces({ product_id: product.id }, { take: 1 })
    const pieceUpdate: Record<string, any> = {}
    const setIf = (key: string, value: unknown) => {
      if (value !== undefined && (piece?.[key] ?? null) !== value) pieceUpdate[key] = value
    }
    setIf("item_number", row.item_number)
    if (row.collection) setIf("family", ["collector", "artisan", "black"].includes(row.collection) ? "rare" : "rich")
    setIf("metal", row.metal_en)
    setIf("stones", row.stones_en)
    setIf("dimensions", row.dimensions_en)
    setIf("gold_weight_g", row.gold_weight_g)
    setIf("lead_time_min_weeks", row.lead_min)
    setIf("lead_time_max_weeks", row.lead_max)
    setIf("contains_antique", row.antique)
    setIf("appointment_only", row.appointment_only)
    if (row.photos_clean !== undefined) setIf("photos_are_placeholders", !row.photos_clean)
    if (row.price_hkd !== undefined) setIf("price_on_request", row.price_hkd === "on request" || row.price_hkd === null)
    if (Object.keys(pieceUpdate).length) {
      changes.push(`details (${Object.keys(pieceUpdate).join(", ")})`)
      if (!opts.dryRun) {
        if (piece) piece = await jewellery.updatePieces({ id: piece.id, ...pieceUpdate })
        else {
          piece = await jewellery.createPieces({ product_id: product.id, ...pieceUpdate })
          await link.create({ [Modules.PRODUCT]: { product_id: product.id }, [JEWELLERY_MODULE]: { piece_id: piece.id } })
        }
      }
    }

    // ---- Chinese text ---------------------------------------------------------------
    for (const [locale, suffix] of [["zh-HK", "zh_hk"], ["zh-CN", "zh_cn"]] as const) {
      const t = await syncTranslation("product", product.id, locale, {
        title: row[`title_${suffix}`],
        description: row[`description_${suffix}`],
      })
      if (t) changes.push(`${locale} name/description`)
      if (piece) {
        const p = await syncTranslation("piece", piece.id, locale, {
          metal: row[`metal_${suffix}`],
          stones: row[`stones_${suffix}`],
        })
        if (p) changes.push(`${locale} metal/stones`)
      }
    }

    if (changes.length) {
      if (!changes.includes("new piece")) totals.updated++
      logger.info(`Row ${row._row} ${row.handle}: ${changes.join(", ")}`)
    } else {
      totals.unchanged++
    }
  }

  const summary = `${totals.created} new, ${totals.updated} updated, ${totals.unchanged} unchanged, ${totals.photos} photo(s) uploaded`
  say(summary)
  if (!opts.dryRun && (totals.created || totals.updated)) {
    const staff: any = container.resolve(STAFF_MODULE)
    await staff.createAuditEntries({
      actor_email: "catalogue import",
      method: "IMPORT",
      path: path.basename(opts.file),
      status: 200,
      allowed: true,
      summary: totals,
    })
    await revalidateStorefront(["products"])
  }

  // ---- Helpers ----------------------------------------------------------------------

  async function ensureStockLevels(productId: string) {
    if (!locationId) return
    const missing = (await loadVariants(productId)).filter((v) => v.inventory_item_id && v.stocked === null)
    if (missing.length) {
      await createInventoryLevelsWorkflow(container).run({
        input: { inventory_levels: missing.map((v) => ({ inventory_item_id: v.inventory_item_id!, location_id: locationId, stocked_quantity: 0 })) },
      })
    }
  }

  async function loadVariants(productId: string) {
    const { data } = await query.graph({
      entity: "product_variant",
      fields: [
        "id",
        "title",
        "options.value",
        "options.option.title",
        "prices.amount",
        "prices.currency_code",
        "inventory_items.inventory_item_id",
        "inventory_items.inventory.location_levels.location_id",
        "inventory_items.inventory.location_levels.stocked_quantity",
      ],
      filters: { product_id: productId },
    })
    return data.map((v: any) => {
      const inv = v.inventory_items?.[0]
      const level = inv?.inventory?.location_levels?.find((l: any) => l.location_id === locationId)
      const sizeOpt = v.options?.find((o: any) => o.option?.title === "Size")
      return {
        id: v.id as string,
        size: (sizeOpt?.value ?? ONE_SIZE) as string,
        hkd: v.prices?.find((p: any) => p.currency_code === "hkd")?.amount ?? null,
        inventory_item_id: inv?.inventory_item_id as string | undefined,
        stocked: level ? (level.stocked_quantity as number) : null,
      }
    })
  }

  /** Make the product's variants match the size list. Returns a short description of what changed, or "". */
  async function syncSizes(productId: string, sizes: string[], handle: string, dryRun: boolean): Promise<string> {
    const want = sizes.length ? sizes : [ONE_SIZE]
    const current = await loadVariants(productId)
    const have = current.map((v) => v.size)
    const toAdd = want.filter((s) => !have.includes(s))
    const toRemove = current.filter((v) => !want.includes(v.size))
    if (!toAdd.length && !toRemove.length) return ""
    const desc = [toAdd.length ? `+${toAdd.join("/")}` : "", toRemove.length ? `-${toRemove.map((v) => v.size).join("/")}` : ""].filter(Boolean).join(" ")
    if (dryRun) return desc

    const { data } = await query.graph({
      entity: "product",
      fields: ["options.id", "options.title", "options.values.value"],
      filters: { id: productId },
    })
    const options: any[] = data[0]?.options ?? []
    const keepPrice = current.find((v) => v.hkd !== null)?.hkd ?? null

    if (toRemove.length) {
      await deleteProductVariantsWorkflow(container).run({ input: { ids: toRemove.map((v) => v.id) } })
    }
    const wantsSizeOption = sizes.length > 0
    const optionTitle = wantsSizeOption ? "Size" : "Piece"
    const otherTitle = wantsSizeOption ? "Piece" : "Size"
    const existing = options.find((o) => o.title === optionTitle)
    const other = options.find((o) => o.title === otherTitle)
    const missingValues = want.filter((v) => !(existing?.values ?? []).some((x: any) => x.value === v))
    await createAndLinkProductOptionsToProductWorkflow(container).run({
      input: {
        product_id: productId,
        add: existing ? [] : [{ title: optionTitle, values: want }],
        remove: other ? [other.id] : [],
        update: existing && missingValues.length ? [{ product_option_id: existing.id, add: missingValues.map((value) => ({ value })) }] : [],
      },
    })
    if (toAdd.length) {
      await createProductVariantsWorkflow(container).run({
        input: {
          product_variants: toAdd.map((v) => ({
            product_id: productId,
            title: v,
            sku: `RR-${handle}${want.length > 1 ? `-${v}` : ""}`.toUpperCase(),
            options: { [optionTitle]: v },
            manage_inventory: true,
            allow_backorder: true,
            prices: keepPrice !== null ? [{ currency_code: "hkd", amount: keepPrice }] : [],
          })),
        },
      })
      await ensureStockLevels(productId)
    }
    return desc
  }

  /** Merge non-empty cells into the translation for one record and language. Returns true when something changed. */
  async function syncTranslation(reference: string, referenceId: string, locale: string, fields: Record<string, string | null | undefined>) {
    const given = Object.entries(fields).filter(([, v]) => v !== undefined) as [string, string | null][]
    if (!given.length) return false
    const [existing] = await translation.listTranslations({ reference_id: referenceId, locale_code: locale })
    const before: Record<string, string> = { ...(existing?.translations ?? {}) }
    const after: Record<string, string> = { ...before }
    for (const [k, v] of given) {
      if (v === null) delete after[k]
      else after[k] = v
    }
    if (JSON.stringify(before) === JSON.stringify(after)) return false
    if (opts.dryRun) return true
    // updateTranslations merges keys, so a cleared field needs the row written afresh.
    const removedKey = Object.keys(before).some((k) => !(k in after))
    if (existing && !removedKey) {
      await translation.updateTranslations({ id: existing.id, translations: after })
    } else {
      if (existing) await translation.deleteTranslations([existing.id])
      if (Object.keys(after).length) {
        await translation.createTranslations([{ reference, reference_id: referenceId, locale_code: locale, translations: after }])
      }
    }
    return true
  }
}

function stockFor(stock: Row["stock"], variants: { size: string }[]): { qty: Map<string, number>; error?: string } {
  const qty = new Map<string, number>()
  if (stock === null || stock === undefined) return { qty }
  if (typeof stock === "number") {
    if (variants.length > 1) return { qty, error: "this piece has sizes, so give stock per size (50:1, 52:0)" }
    for (const v of variants) qty.set(v.size, stock)
    return { qty }
  }
  for (const [size, n] of Object.entries(stock)) {
    if (!variants.some((v) => v.size === size)) return { qty, error: `no size ${size} on this piece` }
    qty.set(size, n)
  }
  return { qty }
}

export type { SheetIssue }
