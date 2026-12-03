import { notFound } from "next/navigation"
import type { Metadata } from "next"
import type { Locale } from "@/lib/i18n"
import { getDictionary } from "@/lib/dictionary"
import { getCategories, getCollections, getCollectionStories, getRegion, listProducts } from "@/lib/data/catalog"
import { getWishlistIds } from "@/lib/data/customer"
import { Listing, type ListingQuery } from "@/components/listing"
import { pageMeta } from "@/lib/seo"

type Params = { params: Promise<{ locale: string; handle: string }>; searchParams: Promise<ListingQuery> }

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale, handle } = await params
  const [cats, t] = await Promise.all([getCategories(locale as Locale), getDictionary(locale as Locale)])
  const cat = cats.find((c) => c.handle === handle)
  return cat ? pageMeta(locale as Locale, `/c/${handle}`, { title: cat.name, description: t.meta.description }) : {}
}

export default async function CategoryPage({ params, searchParams }: Params) {
  const { locale: raw, handle } = await params
  const locale = raw as Locale
  // Started now, so the piece list below does not wait for it after the categories.
  getRegion().catch(() => {})
  const [t, categories, collections, stories, query, wish] = await Promise.all([
    getDictionary(locale), getCategories(locale), getCollections(locale), getCollectionStories(locale), searchParams, getWishlistIds(),
  ])
  const cat = categories.find((c) => c.handle === handle)
  if (!cat) notFound()
  const products = await listProducts(locale, { category_id: cat.id })
  const present = new Set(products.map((p) => p.collection?.handle).filter(Boolean))
  const chips = collections.filter((c) => present.has(c.handle)).map((c) => ({ value: c.handle, label: c.title }))
  // Tiles between the pieces: the photograph of each collection (never one marked temporary) in this category, the best represented first.
  const perCollection = new Map<string, number>()
  for (const p of products) if (p.collection) perCollection.set(p.collection.handle, (perCollection.get(p.collection.handle) ?? 0) + 1)
  const editorial = collections
    .filter((c) => perCollection.has(c.handle))
    .sort((a, b) => (perCollection.get(b.handle) ?? 0) - (perCollection.get(a.handle) ?? 0))
    .flatMap((c) => {
      const s = stories.find((x) => x.collection_handle === c.handle)
      return s?.thumbnail_url && !s.is_placeholder
        ? [{ src: s.thumbnail_url, href: `/${locale}/collections/${c.handle}`, caption: c.title, chip: c.handle }]
        : []
    })

  return (
    <div className="wrap">
      <header className="page-head">
        <h1>{cat.name}</h1>
      </header>
      <Listing
        locale={locale}
        t={t}
        basePath={`/${locale}/c/${handle}`}
        products={products}
        query={query}
        chips={chips}
        chipLabel={t.listing.filter_collection}
        match={(p, v) => p.collection?.handle === v}
        wished={new Set(wish)}
        editorial={editorial}
      />
    </div>
  )
}
