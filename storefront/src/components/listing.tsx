import Link from "next/link"
import type { Locale } from "@/lib/i18n"
import type { Dictionary } from "@/lib/dictionary"
import type { Product } from "@/lib/types"
import { productState } from "@/lib/data/catalog"
import { fill } from "@/lib/format"
import { ProductCard } from "./product-card"
import { SortSelect } from "./sort-select"

export type ListingQuery = { sort?: string; filter?: string; show?: string }
export type Chip = { value: string; label: string }

const PAGE = 24

export function sortProducts(list: Product[], sort?: string) {
  const price = (p: Product) => {
    const s = productState(p)
    return s.onRequest ? Number.POSITIVE_INFINITY : s.price ?? 0
  }
  if (sort === "price_asc") return [...list].sort((a, b) => price(a) - price(b))
  if (sort === "price_desc") return [...list].sort((a, b) => (price(b) === Infinity ? -1 : price(a) === Infinity ? 1 : price(b) - price(a)))
  return list
}

type Props = {
  locale: Locale
  t: Dictionary
  basePath: string
  products: Product[]
  query: ListingQuery
  chips: Chip[]
  chipLabel: string
  match: (p: Product, value: string) => boolean
  wished: Set<string>
  /** Load the first row at once. Off below a banner, which is the larger picture and should load first. */
  eagerFirstRow?: boolean
}

/** Filter, sort and "show more" all live in the address, so refresh and back keep the view. */
export function Listing({ locale, t, basePath, products, query, chips, chipLabel, match, wished, eagerFirstRow = true }: Props) {
  const filter = chips.some((c) => c.value === query.filter) ? query.filter : undefined
  const filtered = filter ? products.filter((p) => match(p, filter)) : products
  const sorted = sortProducts(filtered, query.sort)
  const show = Math.max(PAGE, Math.min(1000, Number(query.show) || PAGE))
  const visible = sorted.slice(0, show)
  const link = (q: ListingQuery) => {
    const p = new URLSearchParams()
    if (q.filter) p.set("filter", q.filter)
    if (q.sort && q.sort !== "newest") p.set("sort", q.sort)
    if (q.show && Number(q.show) > PAGE) p.set("show", q.show)
    const s = p.toString()
    return `${basePath}${s ? `?${s}` : ""}`
  }
  const count = sorted.length === 1 ? t.listing.piece : fill(t.listing.pieces, { count: sorted.length })

  return (
    <>
      <div className="toolbar">
        {chips.length > 1 ? (
          <nav className="chips fade-edges-x" aria-label={chipLabel}>
            <Link className="chip" href={link({ sort: query.sort })} aria-current={!filter ? "true" : undefined} scroll={false}>{t.listing.all}</Link>
            {chips.map((c) => (
              <Link key={c.value} className="chip" href={link({ sort: query.sort, filter: c.value })} aria-current={filter === c.value ? "true" : undefined} scroll={false}>
                {c.label}
              </Link>
            ))}
          </nav>
        ) : <span />}
        <div className="toolbar-right">
          <span className="count tabular" aria-live="polite">{count}</span>
          <SortSelect label={t.listing.sort} value={query.sort || "newest"} options={[
            { value: "newest", label: t.listing.sort_newest },
            { value: "price_asc", label: t.listing.sort_price_asc },
            { value: "price_desc", label: t.listing.sort_price_desc },
          ]} />
        </div>
      </div>
      {visible.length === 0 ? (
        <div className="empty">
          <p>{t.listing.empty}</p>
          <Link className="more-link" href={basePath}>{t.listing.clear_filters}</Link>
        </div>
      ) : (
        <ul className="grid">
          {visible.map((p, i) => (
            <ProductCard key={p.id} product={p} locale={locale} t={t} wished={wished.has(p.id)} eager={eagerFirstRow && i < 4} />
          ))}
        </ul>
      )}
      {sorted.length > visible.length && (
        <div className="more">
          <p className="count tabular">{visible.length} / {sorted.length}</p>
          <Link className="more-link" href={link({ ...query, filter, show: String(show + PAGE) })} scroll={false}>{t.listing.load_more}</Link>
        </div>
      )}
    </>
  )
}
