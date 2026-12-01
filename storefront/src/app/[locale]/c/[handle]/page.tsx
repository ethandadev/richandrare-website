import { Suspense } from "react"
import { notFound } from "next/navigation"
import type { Metadata } from "next"
import type { Locale } from "@/lib/i18n"
import { getDictionary } from "@/lib/dictionary"
import { getCategories, getCollections, getRegion, listProducts } from "@/lib/data/catalog"
import { getWishlistIds } from "@/lib/data/customer"
import { Listing, type ListingQuery } from "@/components/listing"

type Params = { params: Promise<{ locale: string; handle: string }>; searchParams: Promise<ListingQuery> }

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale, handle } = await params
  const cat = (await getCategories(locale as Locale)).find((c) => c.handle === handle)
  return cat ? { title: cat.name } : {}
}

export default async function CategoryPage({ params, searchParams }: Params) {
  const { locale: raw, handle } = await params
  const locale = raw as Locale
  // Started now, so the piece list below does not wait for it after the categories.
  getRegion().catch(() => {})
  const [t, categories, collections, query, wish] = await Promise.all([
    getDictionary(locale), getCategories(locale), getCollections(locale), searchParams, getWishlistIds(),
  ])
  const cat = categories.find((c) => c.handle === handle)
  if (!cat) notFound()
  const products = await listProducts(locale, { category_id: cat.id })
  const present = new Set(products.map((p) => p.collection?.handle).filter(Boolean))
  const chips = collections.filter((c) => present.has(c.handle)).map((c) => ({ value: c.handle, label: c.title }))

  return (
    <div className="wrap">
      <header className="page-head">
        <h1>{cat.name}</h1>
      </header>
      <Suspense>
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
        />
      </Suspense>
    </div>
  )
}
