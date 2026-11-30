import type { Metadata } from "next"
import type { Locale } from "@/lib/i18n"
import { getDictionary } from "@/lib/dictionary"
import { HIDDEN_FROM_NAV, getCategories, searchProducts } from "@/lib/data/catalog"
import { getWishlistIds } from "@/lib/data/customer"
import { fill } from "@/lib/format"
import { ProductCard } from "@/components/product-card"
import Link from "next/link"

type Params = { params: Promise<{ locale: string }>; searchParams: Promise<{ q?: string; page?: string }> }

const PAGE = 48

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale } = await params
  return { title: (await getDictionary(locale as Locale)).search.title, robots: { index: false } }
}

export default async function SearchPage({ params, searchParams }: Params) {
  const { locale: raw } = await params
  const locale = raw as Locale
  const sp = await searchParams
  const q = String(sp.q ?? "").trim().slice(0, 80)
  const [t, wish, allCategories] = await Promise.all([getDictionary(locale), getWishlistIds(), getCategories(locale)])
  const categories = allCategories.filter((c) => !HIDDEN_FROM_NAV.has(c.handle))
  let results: Awaited<ReturnType<typeof searchProducts>> = []
  let failed = false
  if (q) {
    try {
      results = await searchProducts(locale, q)
    } catch {
      failed = true
    }
  }
  // "page" is how many pages of results are shown, so a refresh or Back keeps everything already seen.
  const pages = Math.max(1, Math.ceil(results.length / PAGE))
  const page = Math.min(pages, Math.max(1, Math.floor(Number(sp.page)) || 1))
  const visible = results.slice(0, page * PAGE)
  const href = (n?: number) => `/${locale}/search?q=${encodeURIComponent(q)}${n && n > 1 ? `&page=${n}` : ""}`
  const wished = new Set(wish)
  const categoryLinks = (
    <ul className="chips">
      {categories.map((c) => <li key={c.id}><Link className="link-btn" href={`/${locale}/c/${c.handle}`}>{c.name}</Link></li>)}
    </ul>
  )
  return (
    <div className="wrap">
      <header className="page-head search-head">
        <h1>{t.search.title}</h1>
        <form action={`/${locale}/search`} method="get" role="search" className="search-form">
          <label htmlFor="q" className="sr-only">{t.search.label}</label>
          <input id="q" name="q" type="search" className="input input--large" defaultValue={q} placeholder={t.search.placeholder} autoComplete="off" enterKeyHint="search" autoFocus={!q} />
          <button type="submit" className="link-btn">{t.search.submit}</button>
        </form>
      </header>
      {!q ? (
        <div className="empty">
          <p className="muted">{t.search.prompt}</p>
          {categoryLinks}
        </div>
      ) : failed ? (
        <div className="empty">
          <p>{t.listing.error}</p>
          <Link className="link-btn" href={href()}>{t.listing.retry}</Link>
        </div>
      ) : results.length === 0 ? (
        <div className="empty">
          <p>{fill(t.search.none, { q })}</p>
          {categoryLinks}
        </div>
      ) : (
        <>
          <p className="count tabular results-count" aria-live="polite">
            {fill(results.length === 1 ? t.search.result : t.search.results, { count: results.length, q })}
          </p>
          <ul className="grid">
            {visible.map((p, i) => <ProductCard key={p.id} product={p} locale={locale} t={t} wished={wished.has(p.id)} priority={i < 2} />)}
          </ul>
          {results.length > visible.length && (
            <div className="more">
              <p className="count tabular">{visible.length} / {results.length}</p>
              <Link className="more-link" href={href(page + 1)} scroll={false}>{t.listing.load_more}</Link>
            </div>
          )}
        </>
      )}
    </div>
  )
}
