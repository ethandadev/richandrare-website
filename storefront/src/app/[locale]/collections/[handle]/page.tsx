import Image from "next/image"
import { notFound } from "next/navigation"
import type { Metadata } from "next"
import type { Locale } from "@/lib/i18n"
import { getDictionary } from "@/lib/dictionary"
import { HIDDEN_FROM_NAV, getCategories, getCollections, getCollectionStories, getRegion, listProducts } from "@/lib/data/catalog"
import { getWishlistIds } from "@/lib/data/customer"
import { Listing, type ListingQuery } from "@/components/listing"
import { pageMeta } from "@/lib/seo"

type Params = { params: Promise<{ locale: string; handle: string }>; searchParams: Promise<ListingQuery> }

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale, handle } = await params
  const [collections, stories] = await Promise.all([getCollections(locale as Locale), getCollectionStories(locale as Locale)])
  const col = collections.find((c) => c.handle === handle)
  const story = stories.find((s) => s.collection_handle === handle)
  if (!col) return {}
  const banner = story?.banner_url ? [{ url: story.banner_url, alt: col.title }] : undefined
  return pageMeta(locale as Locale, `/collections/${handle}`, { title: col.title, description: story?.story, images: banner })
}

export default async function CollectionPage({ params, searchParams }: Params) {
  const { locale: raw, handle } = await params
  const locale = raw as Locale
  // Started now, so the piece list below does not wait for it after the collections.
  getRegion().catch(() => {})
  const [t, collections, stories, categories, query, wish] = await Promise.all([
    getDictionary(locale), getCollections(locale), getCollectionStories(locale), getCategories(locale), searchParams, getWishlistIds(),
  ])
  const col = collections.find((c) => c.handle === handle)
  if (!col) notFound()
  const story = stories.find((s) => s.collection_handle === handle)
  const products = await listProducts(locale, { collection_id: col.id })
  const present = new Set(products.flatMap((p) => p.categories?.map((c) => c.handle) ?? []))
  const chips = categories.filter((c) => present.has(c.handle) && !HIDDEN_FROM_NAV.has(c.handle)).map((c) => ({ value: c.handle, label: c.name }))
  const family = (col.metadata?.family as string) ?? story?.family

  return (
    <>
      {story?.banner_url && (
        <div className="banner">
          <Image src={story.banner_url} alt="" fill preload sizes="100vw" />
          {story.is_placeholder && <span className="placeholder-flag">{t.common.placeholder_photo}</span>}
        </div>
      )}
      <div className="wrap">
        <header className="page-head page-head--split">
          <div>
            {family && <p className="kicker">{family === "rare" ? t.listing.collection_family_rare : t.listing.collection_family_rich}</p>}
            <h1>{col.title}</h1>
          </div>
          {story?.story && <p className="lede">{story.story}</p>}
        </header>
        <Listing
          locale={locale}
          t={t}
          basePath={`/${locale}/collections/${handle}`}
          products={products}
          query={query}
          chips={chips}
          chipLabel={t.listing.filter_collection}
          match={(p, v) => !!p.categories?.some((c) => c.handle === v)}
          wished={new Set(wish)}
          eagerFirstRow={!story?.banner_url}
          editorial={story?.thumbnail_url ? [{ src: story.thumbnail_url, placeholder: story.is_placeholder }] : []}
        />
      </div>
    </>
  )
}
