import "server-only"
import { cache } from "react"
import { medusa } from "../medusa"
import type { Locale } from "../i18n"
import type { Category, Collection, CollectionStory, Piece, Product } from "../types"
import { search } from "../search"

const CATALOG_TTL = 60
const PRODUCT_FIELDS =
  "id,handle,title,subtitle,description,thumbnail,created_at,metadata,*images,*collection,*categories,*options,*options.values,*variants,*variants.options,*variants.options.option,*variants.calculated_price,+variants.inventory_quantity"
// Only what a product card and the list filters use. Stock is left out: cards show no stock, and
// counting it costs the backend an inventory lookup per piece. (Categories must stay whole: the
// store API drops a narrowed category list.)
const CARD_FIELDS =
  "id,handle,title,thumbnail,created_at,metadata,images.id,images.url,collection.id,collection.handle,collection.title,*categories,variants.id,variants.manage_inventory,*variants.calculated_price"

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

/**
 * Collections that have at least one published piece. Many pieces are hidden until they have a real price,
 * so a collection can be empty for now: menus, the home page and the jewellery page leave those out and
 * bring them back by themselves when a priced piece is published.
 */
export const getListedCollections = cache(async (locale: Locale): Promise<Collection[]> => {
  const [collections, products] = await Promise.all([getCollections(locale), listProducts(locale, {})])
  const used = new Set(products.flatMap((p) => (p.collection?.handle ? [p.collection.handle] : [])))
  return collections.filter((c) => used.has(c.handle))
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
  const chunks: string[][] = []
  for (let i = 0; i < productIds.length; i += 100) chunks.push(productIds.slice(i, i + 100))
  // Asked for together, not one chunk after another.
  const results = await Promise.all(
    chunks.map((ids) =>
      medusa<{ pieces: Piece[] }>("/store/pieces", {
        query: { product_id: ids.join(",") },
        locale,
        revalidate: CATALOG_TTL,
        tags: ["products"],
      })
    )
  )
  return new Map(results.flatMap(({ pieces }) => pieces.map((p) => [p.product_id, p] as const)))
}

async function attachPieces(products: Product[], locale: Locale): Promise<Product[]> {
  const pieces = await getPieces(products.map((p) => p.id), locale)
  return products.map((p) => ({ ...p, piece: pieces.get(p.id) ?? null }))
}

type ListFilter = { category_id?: string; collection_id?: string; q?: string; id?: string[] }

/** Every published piece matching the filter (the catalogue is a few hundred pieces, so lists are fetched whole and sorted here). */
export async function listProducts(locale: Locale, filter: ListFilter, opts: { cards?: boolean; fields?: string } = { cards: true }): Promise<Product[]> {
  const region = await getRegion()
  const PAGE = 100
  // Each page brings its own pieces, so one page's details load while other pages are still coming.
  const page = async (offset: number) => {
    const { products, count } = await medusa<{ products: Product[]; count: number }>("/store/products", {
      query: {
        fields: opts.fields ?? (opts.cards ? CARD_FIELDS : PRODUCT_FIELDS),
        region_id: region.id,
        limit: PAGE,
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
    return { products: await attachPieces(products, locale), count }
  }
  const first = await page(0)
  // The first page gives the total; the other pages (up to 1000 pieces) are asked for together.
  const rest: Promise<{ products: Product[] }>[] = []
  if (first.products.length === PAGE) {
    for (let offset = PAGE; offset < Math.min(first.count, 1000); offset += PAGE) rest.push(page(offset))
  }
  return [first, ...(await Promise.all(rest))].flatMap((r) => r.products)
}

/** Categories that exist for filtering but are not in the top menu or search suggestions (Ethan, 2026-11-30: no High Jewellery tab). */
export const HIDDEN_FROM_NAV = new Set(["high-jewellery"])

/** The English words of every piece, so a search in any language can also match the English catalogue. */
const SEARCH_FIELDS = "id,handle,title,description,*collection,*categories"

/**
 * Search in the page language. The catalogue is a few hundred pieces and both lists are cached, so the
 * matching runs here: the store's own search only knows the English text and matches inside words.
 */
export async function searchProducts(locale: Locale, q: string): Promise<Product[]> {
  const [local, english] = await Promise.all([
    listProducts(locale, {}),
    listProducts("en", {}, { fields: SEARCH_FIELDS }),
  ])
  const en = new Map(english.map((p) => [p.id, p]))
  // The card list has no descriptions, so English searches read them from the second list.
  const pieces = locale === "en" ? local.map((p) => ({ ...p, description: en.get(p.id)?.description ?? p.description })) : local
  return search(q, locale, pieces, en)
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
/** The one stock rule for the product page, bag and checkout: in stock when the boutique holds enough of it. */
export function hasStock(v: { manage_inventory?: boolean; inventory_quantity?: number | null } | undefined, quantity = 1): boolean {
  return !v?.manage_inventory || (v.inventory_quantity ?? 0) >= quantity
}

/** Stock for the pieces in a bag, by variant (a cart line does not carry the boutique's count). */
export async function getStock(productIds: string[], locale: Locale): Promise<Map<string, { manage_inventory: boolean; inventory_quantity: number }>> {
  if (!productIds.length) return new Map()
  const products = await listProducts(locale, { id: productIds }, { fields: "id,*variants,+variants.inventory_quantity" })
  return new Map(products.flatMap((p) => (p.variants ?? []).map((v: any) => [v.id, { manage_inventory: !!v.manage_inventory, inventory_quantity: v.inventory_quantity ?? 0 }] as const)))
}

export function productState(p: Product) {
  const v = p.variants?.[0]
  const price = v?.calculated_price?.calculated_amount ?? null
  const inStock = hasStock(v)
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
