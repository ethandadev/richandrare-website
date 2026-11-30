import type { Metadata } from "next"
import type { Locale } from "@/lib/i18n"
import { getDictionary } from "@/lib/dictionary"
import { getCategories, listProducts } from "@/lib/data/catalog"
import { getWishlistIds } from "@/lib/data/customer"
import { fill } from "@/lib/format"
import { ProductCard } from "@/components/product-card"
import Link from "next/link"

type Params = { params: Promise<{ locale: string }>; searchParams: Promise<{ q?: string }> }

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale } = await params
  return { title: (await getDictionary(locale as Locale)).search.title, robots: { index: false } }
}

export default async function SearchPage({ params, searchParams }: Params) {
  const { locale: raw } = await params
  const locale = raw as Locale
  const q = String((await searchParams).q ?? "").trim().slice(0, 80)
  const [t, wish, categories] = await Promise.all([getDictionary(locale), getWishlistIds(), getCategories(locale)])
  let results: Awaited<ReturnType<typeof listProducts>> = []
  let failed = false
  if (q) {
    try {
      results = await listProducts(locale, { q })
    } catch {
      failed = true
    }
  }
  const wished = new Set(wish)
  return (
    <div className="wrap">
      <header className="page-head search-head">
        <h1>{t.search.title}</h1>
        <form action={`/${locale}/search`} method="get" role="search" className="search-form">
          <label htmlFor="q" className="sr-only">{t.search.label}</label>
          <input id="q" name="q" type="search" className="input input--large" defaultValue={q} placeholder={t.search.placeholder} autoComplete="off" enterKeyHint="search" autoFocus={!q} />
          <button type="submit" className="btn">{t.search.submit}</button>
        </form>
      </header>
      {!q ? (
        <div className="empty">
          <p className="muted">{t.search.prompt}</p>
          <ul className="chips">
            {categories.map((c) => <li key={c.id}><Link className="chip" href={`/${locale}/c/${c.handle}`}>{c.name}</Link></li>)}
          </ul>
        </div>
      ) : failed ? (
        <div className="empty">
          <p>{t.listing.error}</p>
          <Link className="btn btn--quiet" href={`/${locale}/search?q=${encodeURIComponent(q)}`}>{t.listing.retry}</Link>
        </div>
      ) : results.length === 0 ? (
        <div className="empty">
          <p>{fill(t.search.none, { q })}</p>
          <ul className="chips">
            {categories.map((c) => <li key={c.id}><Link className="chip" href={`/${locale}/c/${c.handle}`}>{c.name}</Link></li>)}
          </ul>
        </div>
      ) : (
        <>
          <p className="count tabular results-count" aria-live="polite">{fill(t.search.results, { count: results.length, q })}</p>
          <ul className="grid">
            {results.slice(0, 96).map((p) => <ProductCard key={p.id} product={p} locale={locale} t={t} wished={wished.has(p.id)} />)}
          </ul>
        </>
      )}
    </div>
  )
}
