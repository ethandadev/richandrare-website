import type { ExecArgs } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, Modules, ProductStatus } from "@medusajs/framework/utils"
import {
  createApiKeysWorkflow,
  createCollectionsWorkflow,
  createInventoryLevelsWorkflow,
  createProductCategoriesWorkflow,
  createProductsWorkflow,
  createRegionsWorkflow,
  createSalesChannelsWorkflow,
  deleteSalesChannelsWorkflow,
  createShippingOptionsWorkflow,
  createShippingProfilesWorkflow,
  createStockLocationsWorkflow,
  linkSalesChannelsToApiKeyWorkflow,
  linkSalesChannelsToStockLocationWorkflow,
  updateApiKeysWorkflow,
  updateStoresWorkflow,
} from "@medusajs/medusa/core-flows"
import fs from "fs"
import path from "path"
import { JEWELLERY_MODULE } from "../modules/jewellery"
import { CONTENT_MODULE } from "../modules/content"
import { SITE_LOCALES } from "../lib/locale"
import { nameInventoryItems } from "./catalogue/inventory-titles"
import { BOUTIQUES, CATEGORIES, COLLECTIONS, DELIVERY_COUNTRIES, HERO_ALT, PAGES, PRESS, SETTINGS } from "./data/site-content"
import { samplePricesAllowed } from "../lib/cart-rules"
import { draftDescription, draftStones, METALS, OTHER_LOCALES, pieceTitle } from "./data/piece-words"

type CatalogItem = {
  slug: string
  item_number: string
  folder: string
  collection: string | null
  family: "rich" | "rare"
  categories: string[]
  noun: string
  description_draft: string
  metal_draft: string | null
  stones_draft: string | null
  /** Public versions of the drafts above, without the cataloguing notes. A null metal or stones hides the line. */
  description_web?: string
  metal_web?: string | null
  stones_web?: string | null
  images: string[]
  watermarked: boolean
}

/**
 * Fills an empty database: store, region, delivery, categories, collections,
 * the 267 pieces from product-inventory.csv, and the website content.
 *
 * SAMPLE_PRICES=true gives every piece a test price of HK$100 so the bag and
 * checkout can be tried. Those prices are flagged and the storefront labels
 * them "Sample price". Never set it on the live shop.
 */
export default async function seed({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const link = container.resolve(ContainerRegistrationKeys.LINK)
  const storeModule = container.resolve(Modules.STORE)
  const fulfillment = container.resolve(Modules.FULFILLMENT)
  const translation: any = container.resolve(Modules.TRANSLATION)
  const salesChannels = container.resolve(Modules.SALES_CHANNEL)

  const products = container.resolve(Modules.PRODUCT)
  if ((await products.listProducts({}, { take: 1 })).length) {
    logger.info("Products already exist. Seed skipped.")
    return
  }

  const assetBase = (process.env.ASSET_BASE_URL || process.env.FILE_BASE_URL || "http://localhost:9000/static").replace(/\/$/, "")
  const catalog: { products: CatalogItem[]; site: Record<string, string> } = JSON.parse(
    fs.readFileSync(path.join(__dirname, "data", "catalog.json"), "utf8")
  )
  const asset = (rel: string) => `${assetBase}/${rel}`
  // Site pictures (hero, collection banners and thumbnails) live in git under data/site and go
  // through the file module, so they end up on local disk or Cloudflare R2, whichever is set up.
  const fileModule = container.resolve(Modules.FILE)
  const uploaded = new Map<string, string>()
  const siteAsset = async (rel: string | undefined): Promise<string | null> => {
    if (!rel) return null
    if (uploaded.has(rel)) return uploaded.get(rel)!
    const local = path.join(__dirname, "data", rel)
    if (!fs.existsSync(local)) return asset(rel)
    const [file] = await fileModule.createFiles([
      { filename: rel, mimeType: "image/webp", content: fs.readFileSync(local).toString("base64"), access: "public" } as any,
    ])
    uploaded.set(rel, file.url)
    return file.url
  }
  const samplePrices = process.env.SAMPLE_PRICES === "true"
  if (samplePrices && !samplePricesAllowed()) {
    throw new Error("SAMPLE_PRICES=true would put every piece on sale for HK$100. It is refused when NODE_ENV=production.")
  }

  const addTranslations = async (reference: string, reference_id: string, tr: Record<string, Record<string, string> | undefined>) => {
    const rows = Object.entries(tr)
      .filter(([, v]) => v && Object.keys(v).length)
      .map(([locale_code, translations]) => ({ reference, reference_id, locale_code, translations }))
    if (rows.length) await translation.createTranslations(rows)
  }

  // ---- Store, languages, currency -------------------------------------------------
  logger.info("Store and languages")
  const [store] = await storeModule.listStores()
  // Medusa creates "Default Sales Channel" on first start. Rename it to Website rather than
  // keep a second, unused channel that makes every product read "1 of 2 sales channels".
  let [channel] = await salesChannels.listSalesChannels({ name: "Website" })
  const [medusaDefault] = await salesChannels.listSalesChannels({ name: "Default Sales Channel" })
  if (!channel && medusaDefault) {
    channel = await salesChannels.updateSalesChannels(medusaDefault.id, { name: "Website", description: "richandrare.hk" })
  }
  if (!channel) {
    const { result } = await createSalesChannelsWorkflow(container).run({
      input: { salesChannelsData: [{ name: "Website", description: "richandrare.hk" }] },
    })
    channel = result[0]
  }
  await updateStoresWorkflow(container).run({
    input: {
      selector: { id: store.id },
      update: {
        name: "Rich & Rare",
        supported_currencies: [{ currency_code: "hkd", is_default: true }],
        supported_locales: SITE_LOCALES.map((locale_code) => ({ locale_code })),
        default_sales_channel_id: channel.id,
      } as any,
    },
  })
  if (medusaDefault && medusaDefault.id !== channel.id) {
    await deleteSalesChannelsWorkflow(container).run({ input: { ids: [medusaDefault.id] } })
  }

  // ---- Region and payment ----------------------------------------------------------
  logger.info("Region")
  const paymentProviders = process.env.STRIPE_API_KEY ? ["pp_stripe_stripe"] : ["pp_system_default"]
  const { result: regions } = await createRegionsWorkflow(container).run({
    input: {
      regions: [
        {
          name: "Worldwide",
          currency_code: "hkd",
          countries: DELIVERY_COUNTRIES,
          payment_providers: paymentProviders,
          automatic_taxes: false,
        },
      ],
    },
  })
  const region = regions[0]
  await updateStoresWorkflow(container).run({
    input: { selector: { id: store.id }, update: { default_region_id: region.id } },
  })

  // ---- Stock location, delivery and pickup ------------------------------------------
  logger.info("Delivery")
  const { result: locations } = await createStockLocationsWorkflow(container).run({
    input: {
      locations: [
        {
          name: "Wyndham Street boutique",
          address: { address_1: "12 Wyndham Street", city: "Central", country_code: "HK" },
        },
      ],
    },
  })
  const location = locations[0]
  await updateStoresWorkflow(container).run({
    input: { selector: { id: store.id }, update: { default_location_id: location.id } },
  })
  await link.create({
    [Modules.STOCK_LOCATION]: { stock_location_id: location.id },
    [Modules.FULFILLMENT]: { fulfillment_provider_id: "manual_manual" },
  })
  await linkSalesChannelsToStockLocationWorkflow(container).run({
    input: { id: location.id, add: [channel.id] },
  })

  let [profile] = await fulfillment.listShippingProfiles({ type: "default" })
  if (!profile) {
    const { result } = await createShippingProfilesWorkflow(container).run({
      input: { data: [{ name: "Jewellery", type: "default" }] },
    })
    profile = result[0]
  }

  const deliverySet = await fulfillment.createFulfillmentSets({
    name: "Insured courier from Hong Kong",
    type: "shipping",
    service_zones: [
      { name: "Delivery countries", geo_zones: DELIVERY_COUNTRIES.map((country_code) => ({ type: "country" as const, country_code })) },
    ],
  })
  const pickupSet = await fulfillment.createFulfillmentSets({
    name: "Collect at Wyndham Street",
    type: "pickup",
    service_zones: [{ name: "Hong Kong boutique", geo_zones: [{ type: "country", country_code: "hk" }] }],
  })
  for (const set of [deliverySet, pickupSet]) {
    await link.create({
      [Modules.STOCK_LOCATION]: { stock_location_id: location.id },
      [Modules.FULFILLMENT]: { fulfillment_set_id: set.id },
    })
  }
  const storeRules = [
    { attribute: "enabled_in_store", value: "true", operator: "eq" as const },
    { attribute: "is_return", value: "false", operator: "eq" as const },
  ]
  const { result: shippingOptions } = await createShippingOptionsWorkflow(container).run({
    input: [
      {
        name: "Free insured delivery",
        price_type: "flat",
        provider_id: "manual_manual",
        service_zone_id: deliverySet.service_zones[0].id,
        shipping_profile_id: profile.id,
        type: { label: "Insured delivery", description: "Insured courier, signature on arrival", code: "insured" },
        prices: [{ currency_code: "hkd", amount: 0 }, { region_id: region.id, amount: 0 }],
        rules: storeRules,
      },
      {
        name: "Collect at Wyndham Street",
        price_type: "flat",
        provider_id: "manual_manual",
        service_zone_id: pickupSet.service_zones[0].id,
        shipping_profile_id: profile.id,
        type: { label: "Boutique collection", description: "12 Wyndham Street, Central, Hong Kong", code: "pickup" },
        prices: [{ currency_code: "hkd", amount: 0 }, { region_id: region.id, amount: 0 }],
        rules: storeRules,
      },
    ],
  })
  await addTranslations("shipping_option", shippingOptions[0].id, {
    "zh-HK": { name: "免費投保速遞" }, "zh-CN": { name: "免费投保快递" },
    "fr-FR": { name: "Livraison assurée offerte" }, "es-ES": { name: "Envío asegurado gratuito" }, "ja-JP": { name: "無料の保険付き配送" },
  })
  await addTranslations("shipping_option", shippingOptions[1].id, {
    "zh-HK": { name: "雲咸街店舖自取" }, "zh-CN": { name: "云咸街店铺自取" },
    "fr-FR": { name: "Retrait à Wyndham Street" }, "es-ES": { name: "Recogida en Wyndham Street" }, "ja-JP": { name: "ウィンダム・ストリートで受け取り" },
  })

  // ---- Publishable key for the storefront -------------------------------------------
  // Medusa creates "Default Publishable API Key" on first start; rename it rather than keep two.
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data: existingKeys } = await query.graph({
    entity: "api_key",
    fields: ["id", "title", "token", "sales_channels.id"],
    filters: { type: "publishable", title: "Default Publishable API Key", revoked_at: null },
  })
  let key: { id: string; token: string }
  if (existingKeys[0]) {
    const { result } = await updateApiKeysWorkflow(container).run({
      input: { selector: { id: existingKeys[0].id }, update: { title: "Storefront" } },
    })
    key = result[0]
  } else {
    const { result } = await createApiKeysWorkflow(container).run({
      input: { api_keys: [{ title: "Storefront", type: "publishable", created_by: "" }] },
    })
    key = result[0]
  }
  if (!(existingKeys[0]?.sales_channels ?? []).some((c: any) => c?.id === channel.id)) {
    await linkSalesChannelsToApiKeyWorkflow(container).run({ input: { id: key.id, add: [channel.id] } })
  }

  // ---- Categories and collections --------------------------------------------------
  logger.info("Categories and collections")
  const { result: cats } = await createProductCategoriesWorkflow(container).run({
    input: {
      product_categories: CATEGORIES.map((c) => ({ name: c.name, handle: c.handle, rank: c.rank, is_active: true, is_internal: false })),
    },
  })
  const catId = new Map(cats.map((c) => [c.handle, c.id]))
  for (const c of CATEGORIES) {
    await addTranslations("product_category", catId.get(c.handle)!, Object.fromEntries(Object.entries(c.tr).map(([l, name]) => [l, { name: name! }])))
  }
  const { result: colls } = await createCollectionsWorkflow(container).run({
    input: { collections: COLLECTIONS.map((c) => ({ title: c.title, handle: c.handle, metadata: { family: c.family, rank: c.rank } })) },
  })
  const collId = new Map(colls.map((c) => [c.handle, c.id]))
  for (const c of COLLECTIONS) {
    await addTranslations("product_collection", collId.get(c.handle)!, Object.fromEntries(Object.entries(c.tr).map(([l, title]) => [l, { title: title! }])))
  }

  // ---- Products ---------------------------------------------------------------------
  logger.info(`Products (${catalog.products.length})${samplePrices ? " with sample prices" : ""}`)
  const metalOf = (p: CatalogItem) => ("metal_web" in p ? p.metal_web ?? null : p.metal_draft)
  const titleFor = (p: CatalogItem) => {
    const coll = COLLECTIONS.find((c) => c.handle === p.collection)
    const t = coll ? `${coll.title} ${p.noun}` : p.noun
    return t.charAt(0).toUpperCase() + t.slice(1)
  }
  const jewellery: any = container.resolve(JEWELLERY_MODULE)
  const batchSize = 25
  for (let i = 0; i < catalog.products.length; i += batchSize) {
    const batch = catalog.products.slice(i, i + batchSize)
    const { result: created } = await createProductsWorkflow(container).run({
      input: {
        products: batch.map((p) => ({
          title: titleFor(p),
          handle: `${p.collection ?? "rr"}-${p.slug}`,
          description: p.description_web ?? p.description_draft,
          status: ProductStatus.PUBLISHED,
          collection_id: p.collection ? collId.get(p.collection) : undefined,
          category_ids: p.categories.map((h) => catId.get(h)!).filter(Boolean),
          thumbnail: p.images[0] ? asset(p.images[0]) : undefined,
          images: p.images.map((url) => ({ url: asset(url) })),
          shipping_profile_id: profile.id,
          sales_channels: [{ id: channel.id }],
          metadata: {
            source_folder: p.folder,
            // Names and descriptions were drafted from the photos and still need the store team's facts.
            facts_draft: true,
            ...(samplePrices ? { sample_price: true } : {}),
          },
          options: [{ title: "Piece", values: ["Standard"] }],
          variants: [
            {
              title: "Standard",
              sku: `RR-${p.slug}`.toUpperCase(),
              options: { Piece: "Standard" },
              manage_inventory: true,
              // Every piece stays orderable; at zero stock the lead time shows instead.
              allow_backorder: true,
              prices: samplePrices ? [{ currency_code: "hkd", amount: 100 }] : [],
            },
          ],
        })),
      },
    })
    for (const [j, prod] of created.entries()) {
      const p = batch[j]
      const piece = await jewellery.createPieces({
        product_id: prod.id,
        item_number: p.item_number,
        family: p.family,
        metal: metalOf(p),
        stones: "stones_web" in p ? p.stones_web : p.stones_draft,
        contains_antique: p.collection === "ancient",
        appointment_only: false,
        photos_are_placeholders: p.watermarked,
        price_on_request: !samplePrices,
        lead_time_min_weeks: 3,
        lead_time_max_weeks: 4,
      })
      await link.create({ [Modules.PRODUCT]: { product_id: prod.id }, [JEWELLERY_MODULE]: { piece_id: piece.id } })
      const coll = COLLECTIONS.find((c) => c.handle === p.collection)
      const metal = metalOf(p)
      const stones = "stones_web" in p ? p.stones_web : null
      await addTranslations("product", prod.id, Object.fromEntries(OTHER_LOCALES.map((l) => {
        const title = pieceTitle(l, p.noun, coll)
        const description = draftDescription(l, p.description_web)
        const tr = { ...(title ? { title } : {}), ...(description ? { description } : {}) }
        return [l, Object.keys(tr).length ? tr : undefined]
      })))
      await addTranslations("piece", piece.id, Object.fromEntries(OTHER_LOCALES.map((l) => {
        const tr = {
          ...(metal && METALS[metal] ? { metal: METALS[metal][l] } : {}),
          ...(draftStones(l, stones) ? { stones: draftStones(l, stones)! } : {}),
        }
        return [l, Object.keys(tr).length ? tr : undefined]
      })))
    }
    await nameInventoryItems(container, created.map((p) => p.id))
  }

  // Stock of 1 for every piece at the boutique (staff correct it in the admin).
  const { data: items } = await query.graph({ entity: "inventory_item", fields: ["id"] })
  for (let i = 0; i < items.length; i += 100) {
    await createInventoryLevelsWorkflow(container).run({
      input: {
        inventory_levels: items.slice(i, i + 100).map((it: any) => ({ location_id: location.id, inventory_item_id: it.id, stocked_quantity: 1 })),
      },
    })
  }

  // ---- Website content -------------------------------------------------------------
  logger.info("Website content")
  const content: any = container.resolve(CONTENT_MODULE)
  const site = catalog.site
  const [slide] = await content.createHeroSlides([
    {
      image_url: await siteAsset(site.hero_desktop),
      mobile_image_url: await siteAsset(site.hero_mobile),
      alt: HERO_ALT.en,
      title: "Collector",
      text: "Emeralds set in white gold and diamonds, from our high jewellery.",
      button_label: "Discover the collection",
      link: "/collections/collector",
      tone: "dark",
      is_placeholder: false,
      is_active: true,
      rank: 0,
    },
  ])
  await addTranslations("hero_slide", slide.id, {
    "zh-HK": { alt: HERO_ALT["zh-HK"], title: "收藏家系列", text: "白金與鑽石鑲嵌的祖母綠，來自我們的高級珠寶。", button_label: "探索系列" },
    "zh-CN": { alt: HERO_ALT["zh-CN"], title: "收藏家系列", text: "白金与钻石镶嵌的祖母绿，来自我们的高级珠宝。", button_label: "探索系列" },
    "fr-FR": { alt: HERO_ALT["fr-FR"], text: "Des émeraudes serties d'or blanc et de diamants, issues de notre haute joaillerie.", button_label: "Découvrir la collection" },
    "es-ES": { alt: HERO_ALT["es-ES"], text: "Esmeraldas engastadas en oro blanco y diamantes, de nuestra alta joyería.", button_label: "Descubrir la colección" },
    "ja-JP": { alt: HERO_ALT["ja-JP"], text: "ホワイトゴールドとダイヤモンドにセットしたエメラルド。ハイジュエリーより。", button_label: "コレクションを見る" },
  })

  for (const c of COLLECTIONS) {
    await addTranslations("product_collection", collId.get(c.handle)!, Object.fromEntries(Object.entries(c.tr).map(([l, title]) => [l, { title: title! }])))
  }

  // ---- Products ---------------------------------------------------------------------
  logger.info(`Products (${catalog.products.length})${samplePrices ? " with sample prices" : ""}`)
  const metalOf = (p: CatalogItem) => ("metal_web" in p ? p.metal_web ?? null : p.metal_draft)
  const titleFor = (p: CatalogItem) => {
    const coll = COLLECTIONS.find((c) => c.handle === p.collection)
    const t = coll ? `${coll.title} ${p.noun}` : p.noun
    return t.charAt(0).toUpperCase() + t.slice(1)
  }
  const jewellery: any = container.resolve(JEWELLERY_MODULE)
  const batchSize = 25
  for (let i = 0; i < catalog.products.length; i += batchSize) {
    const batch = catalog.products.slice(i, i + batchSize)
    const { result: created } = await createProductsWorkflow(container).run({
      input: {
        products: batch.map((p) => ({
          title: titleFor(p),
          handle: `${p.collection ?? "rr"}-${p.slug}`,
          description: p.description_web ?? p.description_draft,
          status: ProductStatus.PUBLISHED,
          collection_id: p.collection ? collId.get(p.collection) : undefined,
          category_ids: p.categories.map((h) => catId.get(h)!).filter(Boolean),
          thumbnail: p.images[0] ? asset(p.images[0]) : undefined,
          images: p.images.map((url) => ({ url: asset(url) })),
          shipping_profile_id: profile.id,
          sales_channels: [{ id: channel.id }],
          metadata: {
            source_folder: p.folder,
            // Names and descriptions were drafted from the photos and still need the store team's facts.
            facts_draft: true,
            ...(samplePrices ? { sample_price: true } : {}),
          },
          options: [{ title: "Piece", values: ["Standard"] }],
          variants: [
            {
              title: "Standard",
              sku: `RR-${p.slug}`.toUpperCase(),
              options: { Piece: "Standard" },
              manage_inventory: true,
              // Every piece stays orderable; at zero stock the lead time shows instead.
              allow_backorder: true,
              prices: samplePrices ? [{ currency_code: "hkd", amount: 100 }] : [],
            },
          ],
        })),
      },
    })
    for (const [j, prod] of created.entries()) {
      const p = batch[j]
      const piece = await jewellery.createPieces({
        product_id: prod.id,
        item_number: p.item_number,
        family: p.family,
        metal: metalOf(p),
        stones: "stones_web" in p ? p.stones_web : p.stones_draft,
        contains_antique: p.collection === "ancient",
        appointment_only: false,
        photos_are_placeholders: p.watermarked,
        price_on_request: !samplePrices,
        lead_time_min_weeks: 3,
        lead_time_max_weeks: 4,
      })
      await link.create({ [Modules.PRODUCT]: { product_id: prod.id }, [JEWELLERY_MODULE]: { piece_id: piece.id } })
      const coll = COLLECTIONS.find((c) => c.handle === p.collection)
      const metal = metalOf(p)
      const stones = "stones_web" in p ? p.stones_web : null
      await addTranslations("product", prod.id, Object.fromEntries(OTHER_LOCALES.map((l) => {
        const title = pieceTitle(l, p.noun, coll)
        const description = draftDescription(l, p.description_web)
        const tr = { ...(title ? { title } : {}), ...(description ? { description } : {}) }
        return [l, Object.keys(tr).length ? tr : undefined]
      })))
      await addTranslations("piece", piece.id, Object.fromEntries(OTHER_LOCALES.map((l) => {
        const tr = {
          ...(metal && METALS[metal] ? { metal: METALS[metal][l] } : {}),
          ...(draftStones(l, stones) ? { stones: draftStones(l, stones)! } : {}),
        }
        return [l, Object.keys(tr).length ? tr : undefined]
      })))
    }
    await nameInventoryItems(container, created.map((p) => p.id))
  }

  // Stock of 1 for every piece at the boutique (staff correct it in the admin).
  const { data: items } = await query.graph({ entity: "inventory_item", fields: ["id"] })
  for (let i = 0; i < items.length; i += 100) {
    await createInventoryLevelsWorkflow(container).run({
      input: {
        inventory_levels: items.slice(i, i + 100).map((it: any) => ({ location_id: location.id, inventory_item_id: it.id, stocked_quantity: 1 })),
      },
    })
  }

  // ---- Website content -------------------------------------------------------------
  logger.info("Website content")
  const content: any = container.resolve(CONTENT_MODULE)
  const site = catalog.site
  const [slide] = await content.createHeroSlides([
    {
      image_url: await siteAsset(site.hero_desktop),
      mobile_image_url: await siteAsset(site.hero_mobile),
      alt: "Emerald and diamond necklace with a matching emerald ring",
      title: "Collector",
      text: "Emeralds set in white gold and diamonds, from our high jewellery.",
      button_label: "Discover the collection",
      link: "/collections/collector",
      tone: "dark",
      is_placeholder: true,
      is_active: true,
      rank: 0,
    },
  ])
  await addTranslations("hero_slide", slide.id, {
    "zh-HK": { alt: "祖母綠鑽石項鏈及祖母綠戒指", title: "收藏家系列", text: "白金與鑽石鑲嵌的祖母綠，來自我們的高級珠寶。", button_label: "探索系列" },
    "zh-CN": { alt: "祖母绿钻石项链及祖母绿戒指", title: "收藏家系列", text: "白金与钻石镶嵌的祖母绿，来自我们的高级珠宝。", button_label: "探索系列" },
    "fr-FR": { alt: "Collier en émeraudes et diamants avec sa bague assortie", text: "Des émeraudes serties d'or blanc et de diamants, issues de notre haute joaillerie.", button_label: "Découvrir la collection" },
    "es-ES": { alt: "Collar de esmeraldas y diamantes con su anillo a juego", text: "Esmeraldas engastadas en oro blanco y diamantes, de nuestra alta joyería.", button_label: "Descubrir la colección" },
    "ja-JP": { alt: "エメラルドとダイヤモンドのネックレスと揃いのエメラルドリング", text: "ホワイトゴールドとダイヤモンドにセットしたエメラルド。ハイジュエリーより。", button_label: "コレクションを見る" },
  })

  for (const c of COLLECTIONS) {
    const story = await content.createCollectionStories({
      collection_handle: c.handle,
      family: c.family,
      banner_url: await siteAsset(site[`banner_${c.handle}`]),
      thumbnail_url: await siteAsset(site[`thumb_${c.handle}`]),
      story: c.story,
      is_placeholder: true,
      rank: c.rank,
    })
    await addTranslations("collection_story", story.id, Object.fromEntries(Object.entries(c.story_tr).map(([l, text]) => [l, { story: text! }])))
  }

  for (const b of BOUTIQUES) {
    const { tr, ...data } = b
    const [row] = await content.createBoutiques([{ ...data, is_active: true }])
    await addTranslations("boutique", row.id, tr as any)
  }

  for (const s of SETTINGS) {
    const [row] = await content.createSiteSettings([{ key: s.key, label: s.label, value: s.value, is_public: s.is_public ?? true }])
    await addTranslations("site_setting", row.id, Object.fromEntries(Object.entries(s.tr).map(([l, value]) => [l, { value: value! }])))
  }

  await content.createPressItems(PRESS.map((publication, rank) => ({ publication, rank, is_active: true })))

  for (const p of PAGES) {
    const [page] = await content.createPages([{ handle: p.handle, title: p.title, body: p.body, footer_group: p.footer_group, rank: p.rank, is_published: !!p.published }])
    await addTranslations("page", page.id, p.tr)
  }

  logger.info(`Done. Publishable key: ${key.token}`)
}
