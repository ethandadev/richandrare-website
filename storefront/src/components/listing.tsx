import Link from "next/link"
import { Suspense } from "react"
import type { Locale } from "@/lib/i18n"
import type { Dictionary } from "@/lib/dictionary"
import type { Product } from "@/lib/types"
import { productState } from "@/lib/data/catalog"
import { fill } from "@/lib/format"
import { ProductCard } from "./product-card"
import { SortSelect } from "./sort-select"
import { FadeImage } from "./fade-image"
import "./listing.css"

export type ListingQuery = { sort?: string; filter?: string; show?: string }
export type Chip = { value: string; label: string }
/**
 * A large picture that breaks up the grid. Only real photographs from the catalogue
 * (a collection's own pictures), never made-up copy: the caption, when there is one, is a collection name.
 * With `chip`, the tile shows only when no filter or that filter is chosen.
 */
export type Editorial = { src: string; href?: string; caption?: string; placeholder?: boolean; chip?: string }

const PAGE = 24
/*
 * Where tiles go, counted in pieces before them. The grid is two across on phones and four on wide
 * screens, and a tile spans two columns and two rows, so it starts at an even place: a multiple of
 * four for the left half, two past one for the right half. 6, 20, 34 ... alternate right and left.
 */
const FIRST_TILE = 6
const TILE_EVERY = 14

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
  editorial?: Editorial[]
  /** Name of the default order when the list arrives already arranged (not newest first). */
  defaultSortLabel?: string
}

/** Filter, sort and "show more" all live in the address, so refresh and back keep the view. */
export function Listing({ locale, t, basePath, products, query, chips, chipLabel, match, wished, eagerFirstRow = true, editorial = [], defaultSortLabel }: Props) {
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
  const tiles = editorial.filter((e) => !e.chip || !filter || e.chip === filter)
  const items: ({ kind: "piece"; product: Product; index: number } | { kind: "tile"; tile: Editorial; side: "left" | "right" })[] = []
  visible.forEach((product, index) => {
    const n = items.length - index // tiles placed so far
    // A tile needs four pieces after it to fill the two rows beside it.
    if (n < tiles.length && index === FIRST_TILE + n * TILE_EVERY && visible.length - index >= 4) {
      items.push({ kind: "tile", tile: tiles[n], side: index % 4 === 0 ? "left" : "right" })
    }
    items.push({ kind: "piece", product, index })
  })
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
          {/* Only the sort menu reads the address bar, so only it sits in a boundary. Wrapping the
              whole grid let React send the footer before the grid on slow phones, and the footer
              then jumped down the page. */}
          <Suspense>
            <SortSelect label={t.listing.sort} value={query.sort || "newest"} options={[
              { value: "newest", label: defaultSortLabel ?? t.listing.sort_newest },
              { value: "price_asc", label: t.listing.sort_price_asc },
              { value: "price_desc", label: t.listing.sort_price_desc },
            ]} />
          </Suspense>
        </div>
      </div>
      {visible.length === 0 ? (
        <div className="empty">
          <p>{t.listing.empty}</p>
          <Link className="more-link" href={basePath}>{t.listing.clear_filters}</Link>
        </div>
      ) : (
        <ul className="grid">
          {items.map((it) =>
            it.kind === "piece" ? (
              <ProductCard key={it.product.id} product={it.product} locale={locale} t={t} wished={wished.has(it.product.id)} eager={eagerFirstRow && it.index < 4} />
            ) : (
              <EditorialTile key={`tile-${it.tile.src}`} tile={it.tile} side={it.side} placeholderLabel={t.common.placeholder_photo} />
            )
          )}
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

function EditorialTile({ tile, side, placeholderLabel }: { tile: Editorial; side: "left" | "right"; placeholderLabel: string }) {
  const pic = (
    <div className="editorial-pic">
      <FadeImage src={tile.src} alt="" fill sizes="(min-width: 1000px) 50vw, 100vw" />
      {tile.placeholder && <span className="placeholder-flag">{placeholderLabel}</span>}
    </div>
  )
  // Without a link the picture is there for mood only, so screen readers skip it.
  return tile.href ? (
    <li className="editorial" data-side={side}>
      <Link className="editorial-link" href={tile.href}>
        {pic}
        {tile.caption && <span className="editorial-caption">{tile.caption}</span>}
      </Link>
    </li>
  ) : (
    <li className="editorial" data-side={side} aria-hidden="true">{pic}</li>
  )
}
