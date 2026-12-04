import Link from "next/link"
import Image from "next/image"
import type { Metadata } from "next"
import type { Locale } from "@/lib/i18n"
import { getDictionary } from "@/lib/dictionary"
import { getCart } from "@/lib/data/cart"
import { getPieces, getStock, hasStock } from "@/lib/data/catalog"
import { getSettings } from "@/lib/data/content"
import { fill, money } from "@/lib/format"
import { ringSizeLine } from "@/lib/ring-sizes"
import { BagHeading, BagLineControls } from "@/components/bag-line"
import { ServiceLinks } from "@/components/service-links"
import { summaryServices } from "@/components/summary-services"
import "@/components/commerce.css"

export const dynamic = "force-dynamic"

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  return { title: (await getDictionary(locale as Locale)).bag.title, robots: { index: false } }
}

export default async function BagPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params
  const locale = raw as Locale
  const [t, settings] = await Promise.all([getDictionary(locale), getSettings(locale)])
  let cart = null
  let failed = false
  try {
    cart = await getCart(locale)
  } catch {
    failed = true
  }
  const href = (p: string) => `/${locale}${p}`

  if (failed) {
    return (
      <div className="wrap narrow-page">
        <h1>{t.bag.title}</h1>
        <p>{t.bag.error}</p>
        <Link className="more-link" href={href("/bag")}>{t.error.retry}</Link>
      </div>
    )
  }
  if (!cart || !cart.items.length) {
    return (
      <div className="wrap narrow-page">
        <BagHeading>{t.bag.title}</BagHeading>
        <p className="muted">{t.bag.empty}</p>
        <Link className="more-link" href={href("/jewellery")}>{t.bag.empty_action}</Link>
      </div>
    )
  }

  const productIds = [...new Set(cart.items.map((i) => i.product_id))]
  const [pieces, stock] = await Promise.all([getPieces(productIds, locale), getStock(productIds, locale).catch(() => new Map())])
  const count = cart.items.reduce((n, i) => n + i.quantity, 0)
  const sample = cart.items.some((i) => i.product?.metadata?.sample_price === true)
  const services = summaryServices(t, settings, href)

  return (
    <div className="wrap">
      <header className="page-head page-head--compact"><h1>{t.bag.title}</h1></header>
      <div className="two-col two-col--tight">
        <ul className="lines">
          {cart.items.map((item) => {
            const piece = pieces.get(item.product_id)
            const inStock = hasStock(stock.get(item.variant_id) ?? item.variant, item.quantity)
            const min = piece?.lead_time_min_weeks ?? 3
            const max = piece?.lead_time_max_weeks ?? 4
            return (
              <li className="line" key={item.id}>
                <Link href={href(`/p/${item.product_handle}`)} className="plate" tabIndex={-1} aria-hidden>
                  {item.thumbnail && <Image src={item.thumbnail} alt="" width={256} height={256} />}
                </Link>
                <div className="info">
                  <Link className="title" href={href(`/p/${item.product_handle}`)}>{item.product_title}</Link>
                  {item.title && item.title !== "Default" && item.title !== item.product_title && <span className="muted">{item.title}</span>}
                  {ringSizeLine(item.metadata?.ring_size, t.product) && <span className="muted small">{ringSizeLine(item.metadata?.ring_size, t.product)}</span>}
                  {piece?.item_number && <span className="muted small tabular">{fill(t.product.item_number, { number: piece.item_number })}</span>}
                  <span className="muted small">{inStock ? t.bag.in_stock_line : fill(t.bag.lead_time_line, { min, max })}</span>
                  <BagLineControls lineId={item.id} variantId={item.variant_id} ringSize={typeof item.metadata?.ring_size === "string" ? item.metadata.ring_size : undefined} quantity={item.quantity} name={item.product_title} locale={locale}
                    labels={{
                      quantity: t.bag.quantity, remove: t.bag.remove, removing: t.bag.removing, error: t.bag.error_update,
                      removed: t.bag.removed, undo: t.bag.undo, updated: t.bag.updated, restore_error: t.bag.restore_error,
                    }} />
                </div>
                <span className="price tabular">{money(item.total, locale, cart.currency_code)}</span>
              </li>
            )
          })}
        </ul>
        <aside className="summary" aria-label={t.checkout.order_summary}>
          <dl className="totals">
            <dt>{t.bag.subtotal}<span className="muted small">{fill(t.bag.count_paren, { count })}</span></dt>
            <dd>{money(cart.item_total, locale, cart.currency_code)}</dd>
            <dt>{t.bag.delivery}</dt>
            <dd>{t.bag.free}</dd>
            <dt className="grand">{t.bag.total}</dt>
            <dd className="grand">{money(cart.item_total, locale, cart.currency_code)}</dd>
          </dl>
          {sample && <p className="small muted">{t.product.sample_price}</p>}
          <Link className="btn btn--block" href={href("/checkout")}>{t.bag.checkout}</Link>
          <ServiceLinks items={services} />
          <div className="summary-note small">
            <strong>{t.bag.duties_title}</strong>
            <p>{settings.duties_notice || t.bag.duties_default}</p>
          </div>
          <Link className="more-link small" href={href("/jewellery")}>{t.bag.continue}</Link>
        </aside>
      </div>
    </div>
  )
}
