import Link from "next/link"
import Image from "next/image"
import type { Metadata } from "next"
import type { Locale } from "@/lib/i18n"
import { getDictionary } from "@/lib/dictionary"
import { HIDDEN_FROM_NAV, getCategories, getListedCollections, getCollectionStories, getRegion, listProducts } from "@/lib/data/catalog"
import { getWishlistIds } from "@/lib/data/customer"
import { Listing, type ListingQuery } from "@/components/listing"
import { pageMeta } from "@/lib/seo"
import "./jewellery.css"

type Params = { params: Promise<{ locale: string }>; searchParams: Promise<ListingQuery> }

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale } = await params
  const t = await getDictionary(locale as Locale)
  return pageMeta(locale as Locale, "/jewellery", { title: t.nav.jewellery, description: t.meta.description })
}

/** The banner photo: the first Rare collection's own picture, so staff change it where they change that collection. */
const BANNER_FROM = ["collector", "black", "artisan"]

/**
 * All jewellery, the way the big houses open their jewellery pages: a split banner, the collections
 * as a row of small pictures, then every piece with category filters, sort and a count.
 */
export default async function JewelleryPage({ params, searchParams }: Params) {
  const { locale: raw } = await params
  const locale = raw as Locale
  getRegion().catch(() => {})
  const [t, categories, collections, stories, query, wish, products] = await Promise.all([
    getDictionary(locale), getCategories(locale), getListedCollections(locale), getCollectionStories(locale), searchParams, getWishlistIds(),
    listProducts(locale, {}),
  ])
  const story = new Map(stories.map((s) => [s.collection_handle, s]))
  const familyOf = (c: (typeof collections)[number]) => (c.metadata?.family as string | undefined) ?? story.get(c.handle)?.family
  const families = (["rare", "rich"] as const)
    .map((f) => ({ id: f, label: f === "rare" ? t.nav.rare_family : t.nav.rich_family, list: collections.filter((c) => familyOf(c) === f) }))
    .filter((f) => f.list.length)

  // A picture staff have confirmed comes first; the seeded ones (marked temporary) still beat an empty half.
  const candidates = BANNER_FROM.map((h) => story.get(h)).filter((s) => s?.banner_url)
  const banner = (candidates.find((s) => !s?.is_placeholder) ?? candidates[0])?.banner_url

  // The default order takes one piece from each collection in turn (Rare first, newest first within each),
  // so the page opens on a mix rather than a run of the latest collection.
  const byCollection = new Map<string, typeof products>()
  for (const p of products) {
    const key = p.collection?.handle ?? ""
    byCollection.set(key, [...(byCollection.get(key) ?? []), p])
  }
  const first = families.flatMap((f) => f.list.map((c) => c.handle))
  const order = [...first, ...[...byCollection.keys()].filter((k) => !first.includes(k))]
  const queues = order.map((k) => byCollection.get(k) ?? [])
  const longest = Math.max(0, ...queues.map((q) => q.length))
  const selection: typeof products = []
  for (let i = 0; i < longest; i++) for (const q of queues) if (q[i]) selection.push(q[i])

  // Category filters in menu order, only the ones with pieces in them.
  const present = new Set(products.flatMap((p) => p.categories.map((c) => c.handle)))
  const chips = categories.filter((c) => !HIDDEN_FROM_NAV.has(c.handle) && present.has(c.handle)).map((c) => ({ value: c.handle, label: c.name }))

  // Large pictures between the pieces: each collection's own photograph, the best represented first.
  const perCollection = new Map<string, number>()
  for (const p of products) if (p.collection) perCollection.set(p.collection.handle, (perCollection.get(p.collection.handle) ?? 0) + 1)
  const editorial = collections
    .filter((c) => perCollection.has(c.handle))
    .sort((a, b) => (perCollection.get(b.handle) ?? 0) - (perCollection.get(a.handle) ?? 0))
    .flatMap((c) => {
      const s = story.get(c.handle)
      return s?.thumbnail_url && !s.is_placeholder ? [{ src: s.thumbnail_url, href: `/${locale}/collections/${c.handle}`, caption: c.title }] : []
    })

  return (
    <>
      <header className="jw-hero">
        <div className="jw-hero-pic">
          {banner && <Image src={banner} alt="" fill priority sizes="(min-width: 800px) 50vw, 100vw" />}
        </div>
        <div className="jw-hero-panel">
          <h1>{t.nav.jewellery}</h1>
        </div>
      </header>

      <div className="wrap">
        <nav className="jw-collections" aria-labelledby="jw-collections-h">
          <h2 id="jw-collections-h" className="sr-only">{t.home.collections_title}</h2>
          <div className="jw-families fade-edges" style={{ ["--cols" as string]: families.map((f) => `${f.list.length}fr`).join(" ") }}>
            {families.map((f) => (
              <section key={f.id} className="jw-family" aria-label={f.label} style={{ ["--n" as string]: f.list.length }}>
                <h3>{f.label}</h3>
                <ul>
                  {f.list.map((c) => {
                    const thumb = story.get(c.handle)?.thumbnail_url
                    return (
                      <li key={c.handle}>
                        <Link href={`/${locale}/collections/${c.handle}`}>
                          <span className="jw-thumb">{thumb && <Image src={thumb} alt="" fill sizes="(min-width: 1200px) 150px, 36vw" />}</span>
                          <span className="jw-name">{c.title}</span>
                        </Link>
                      </li>
                    )
                  })}
                </ul>
              </section>
            ))}
          </div>
        </nav>

        <Listing
          locale={locale}
          t={t}
          basePath={`/${locale}/jewellery`}
          products={selection}
          query={query}
          chips={chips}
          chipLabel={t.listing.filter_category}
          match={(p, v) => p.categories.some((c) => c.handle === v)}
          wished={new Set(wish)}
          eagerFirstRow={false}
          editorial={editorial}
          defaultSortLabel={t.listing.sort_selection}
        />
      </div>
    </>
  )
}
