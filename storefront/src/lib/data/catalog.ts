import "server-only"
import { cache } from "react"
import { medusa } from "../medusa"
import type { Locale } from "../i18n"
import type { Category, Collection, CollectionStory, Piece, Product } from "../types"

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
export async function listProducts(locale: Locale, filter: ListFilter, opts: { cards?: boolean } = { cards: true }): Promise<Product[]> {
  const region = await getRegion()
  const PAGE = 100
  // Each page brings its own pieces, so one page's details load while other pages are still coming.
  const page = async (offset: number) => {
    const { products, count } = await medusa<{ products: Product[]; count: number }>("/store/products", {
      query: {
        fields: opts.cards ? CARD_FIELDS : PRODUCT_FIELDS,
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

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
const LATIN_WORD = /^[\p{Script=Latin}\p{N}'’-]+$/u

/**
 * How well a piece matches the search words: 0 when every word is a whole word of the title,
 * a category or the collection ("ring" finds "Rings" but not "Earrings"); 1 when every word
 * appears in those names some other way; 2 when the store matched it on other text, such as the description.
 */
function searchTier(p: Product, words: string[]): number {
  const names = [p.title, p.collection?.title ?? "", ...(p.categories ?? []).map((c) => c.name)].join(" \n ").toLowerCase()
  const whole = words.every((w) => {
    if (!LATIN_WORD.test(w)) return names.includes(w) // CJK and other scripts have no spaces between words
    const stem = w.replace(/(es|s)$/u, "")
    const re = new RegExp(`(?<![\\p{L}\\p{N}])${escapeRe(stem.length >= 3 ? stem : w)}(s|es)?(?![\\p{L}\\p{N}])`, "u")
    return re.test(names)
  })
  if (whole) return 0
  return words.every((w) => names.includes(w)) ? 1 : 2
}

/** Search results with whole-word matches on title, category and collection first, then partial and description matches. */
export async function searchProducts(locale: Locale, q: string): Promise<Product[]> {
  const found = await listProducts(locale, { q })
  const words = q.toLowerCase().split(/\s+/u).filter(Boolean)
  return found
    .map((p, i) => ({ p, i, tier: searchTier(p, words) }))
    .sort((a, b) => a.tier - b.tier || a.i - b.i)
    .map((x) => x.p)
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
