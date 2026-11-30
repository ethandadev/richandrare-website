import "server-only"
import { cache } from "react"
import { medusa } from "../medusa"
import type { Locale } from "../i18n"
import type { Category, Collection, CollectionStory, Piece, Product } from "../types"

const CATALOG_TTL = 60
const PRODUCT_FIELDS =
  "id,handle,title,subtitle,description,thumbnail,created_at,metadata,*images,*collection,*categories,*options,*options.values,*variants,*variants.options,*variants.options.option,*variants.calculated_price,+variants.inventory_quantity"
const CARD_FIELDS =
  "id,handle,title,thumbnail,created_at,metadata,*images,*collection,*categories,*variants,*variants.calculated_price,+variants.inventory_quantity"

export const getRegion = cache(async () => {
  const { regions } = await medusa<{ regions: { id: string; currency_code: string; countries: { iso_2: string; display_name: string }[] }[] }>(
    "/store/regions",
    { query: { fields: "id,currency_code,*countries" }, revalidate: 300, tags: ["regions"] }
  )
  return regions[0]
})

export const getCategories = cache(async (locale: Locale): Promise<Category[]> => {
  const { product_categories } = await medusa<{ product_categories: Category[] }>("/store/product-categories", {
    query: { fields: "id,handle,name,rank", limit: 50 },
    locale,
    revalidate: CATALOG_TTL,
    tags: ["categories"],
  })
  return [...product_categories].sort((a, b) => a.rank - b.rank)
})

export const getCollections = cache(async (locale: Locale): Promise<Collection[]> => {
  const { collections } = await medusa<{ collections: Collection[] }>("/store/collections", {
    query: { fields: "id,handle,title,metadata", limit: 50 },
    locale,
    revalidate: CATALOG_TTL,
    tags: ["collections"],
  })
  return [...collections].sort((a, b) => Number(a.metadata?.rank ?? 99) - Number(b.metadata?.rank ?? 99))
})

export const getCollectionStories = cache(async (locale: Locale): Promise<CollectionStory[]> => {
  const { collection_stories } = await medusa<{ collection_stories: CollectionStory[] }>("/store/content/collections", {
    locale,
    revalidate: CATALOG_TTL,
    tags: ["content"],
  })
  return collection_stories
})

export async function getPieces(productIds: string[], locale: Locale): Promise<Map<string, Piece>> {
  const map = new Map<string, Piece>()
  for (let i = 0; i < productIds.length; i += 100) {
    const ids = productIds.slice(i, i + 100)
    if (!ids.length) continue
    const { pieces } = await medusa<{ pieces: Piece[] }>("/store/pieces", {
      query: { product_id: ids.join(",") },
      locale,
      revalidate: CATALOG_TTL,
      tags: ["products"],
    })
    for (const p of pieces) map.set(p.product_id, p)
  }
  return map
}

async function attachPieces(products: Product[], locale: Locale): Promise<Product[]> {
  const pieces = await getPieces(products.map((p) => p.id), locale)
  return products.map((p) => ({ ...p, piece: pieces.get(p.id) ?? null }))
}

type ListFilter = { category_id?: string; collection_id?: string; q?: string; id?: string[] }

/** Every published piece matching the filter (the catalogue is a few hundred pieces, so lists are fetched whole and sorted here). */
export async function listProducts(locale: Locale, filter: ListFilter, opts: { cards?: boolean } = { cards: true }): Promise<Product[]> {
  const region = await getRegion()
  const out: Product[] = []
  let offset = 0
  for (;;) {
    const { products, count } = await medusa<{ products: Product[]; count: number }>("/store/products", {
      query: {
        fields: opts.cards ? CARD_FIELDS : PRODUCT_FIELDS,
        region_id: region.id,
        limit: 100,
        offset,
        order: "-created_at",
        ...(filter.category_id ? { "category_id[]": [filter.category_id] } : {}),
        ...(filter.collection_id ? { "collection_id[]": [filter.collection_id] } : {}),
        ...(filter.id?.length ? { "id[]": filter.id } : {}),
        q: filter.q,
      },
      locale,
      revalidate: filter.q ? undefined : CATALOG_TTL,
      tags: ["products"],
    })
    out.push(...products)
    offset += products.length
    if (!products.length || offset >= count || out.length >= 1000) break
  }
  return attachPieces(out, locale)
}

export const getProduct = cache(async (handle: string, locale: Locale): Promise<Product | null> => {
  const region = await getRegion()
  const { products } = await medusa<{ products: Product[] }>("/store/products", {
    query: { handle, fields: PRODUCT_FIELDS, region_id: region.id, limit: 1 },
    locale,
    revalidate: CATALOG_TTL,
    tags: ["products"],
  })
  if (!products[0]) return null
  const [withPiece] = await attachPieces(products, locale)
  return withPiece
})

/** Price, stock and lead time of a product, as the storefront shows them. */
export function productState(p: Product) {
  const v = p.variants?.[0]
  const price = v?.calculated_price?.calculated_amount ?? null
  const inStock = !v?.manage_inventory || (v.inventory_quantity ?? 0) > 0
  const onRequest = !!p.piece?.price_on_request || price === null
  return {
    price,
    currency: v?.calculated_price?.currency_code ?? "hkd",
    inStock,
    onRequest,
    sample: p.metadata?.sample_price === true,
    leadMin: p.piece?.lead_time_min_weeks ?? 3,
    leadMax: p.piece?.lead_time_max_weeks ?? 4,
  }
}
