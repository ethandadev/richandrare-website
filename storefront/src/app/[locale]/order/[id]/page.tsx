import Link from "next/link"
import { countryName } from "@/lib/countries"
import Image from "next/image"
import type { Metadata } from "next"
import type { Locale } from "@/lib/i18n"
import { getDictionary } from "@/lib/dictionary"
import { medusa } from "@/lib/medusa"
import { getCustomer } from "@/lib/data/customer"
import { getLastOrderId } from "@/lib/data/session"
import { fill, money, shortDate } from "@/lib/format"
import { ringSizeLine } from "@/lib/ring-sizes"
import { getPieces } from "@/lib/data/catalog"

export const dynamic = "force-dynamic"
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  return { title: (await getDictionary(locale as Locale)).order.page_title, robots: { index: false } }
}

type Order = {
  id: string
  display_id: number
  created_at: string
  status: string
  fulfillment_status: string | null
  email: string
  customer_id: string | null
  currency_code: string
  total: number
  item_total: number
  shipping_total: number
  items: { id: string; product_id: string | null; product_title: string; quantity: number; total: number; thumbnail: string | null; metadata?: Record<string, unknown> | null }[]
  shipping_address: { address_1: string | null; address_2: string | null; city: string | null; postal_code: string | null; country_code: string | null } | null
  shipping_methods: { name: string; data?: Record<string, unknown> | null }[]
}

/** "ethan@example.com" becomes "e•••@example.com". */
function maskEmail(email: string) {
  const [name, domain] = email.split("@")
  if (!domain) return "•••"
  return `${name.slice(0, 1)}•••@${domain}`
}

export default async function OrderPage({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const { locale: raw, id } = await params
  const locale = raw as Locale
  const t = await getDictionary(locale)
  let order: Order | null = null
  if (/^order_[A-Za-z0-9]+$/.test(id)) {
    try {
      order = (await medusa<{ order: Order }>(`/store/orders/${id}`, {
        query: { fields: "id,display_id,created_at,status,fulfillment_status,email,customer_id,currency_code,total,item_total,shipping_total,*items,*shipping_address,*shipping_methods" },
        auth: true,
      })).order
    } catch {}
  }
  if (!order) {
    return (
      <div className="wrap narrow-page">
        <h1>{t.order.not_found}</h1>
        <Link className="more-link" href={`/${locale}`}>{t.error.go_home}</Link>
      </div>
    )
  }

  // Full details only for the browser that placed the order (short-lived cookie) or the signed-in customer who owns it.
  const placedHere = (await getLastOrderId()) === order.id
  const viewer = placedHere ? null : await getCustomer().catch(() => null)
  const owner = !!viewer && !!order.customer_id && viewer.id === order.customer_id
  if (!placedHere && !owner) {
    return (
      <div className="wrap order-page">
        <span className="order-mark" aria-hidden />
        <h1>{t.order.title}</h1>
        <p className="tabular">{fill(t.order.number, { number: order.display_id })}</p>
        <p className="muted">{fill(t.order.email_sent, { email: maskEmail(order.email) })} {t.order.details_in_email}</p>
        {/* Signing in helps only someone not yet signed in; it brings them back here. Otherwise the boutique can help. */}
        {viewer ? (
          <p><Link className="link-btn" href={`/${locale}/client-service`}>{t.order.help}</Link></p>
        ) : (
          <p><Link className="link-btn" href={`/${locale}/account?next=${order.id}`}>{t.order.sign_in_details}</Link></p>
        )}
      </div>
    )
  }  const pieces = await getPieces([...new Set(order.items.map((i) => i.product_id).filter((x): x is string => !!x))], locale).catch(() => new Map())


  const methodName = order.shipping_methods?.[0]?.name ?? ""
  // Checkout stores the choice on the shipping method (the store API hides order metadata);
  // the name test covers orders placed before that.
  const chosen = order.shipping_methods?.[0]?.data?.delivery
  const pickup = chosen ? chosen === "pickup" : /pickup|collect/i.test(methodName)
  const a = order.shipping_address
  const country = a?.country_code ? countryName(a.country_code, locale) : ""
  const address = [a?.address_1, a?.address_2, a?.city, a?.postal_code, country].filter(Boolean).join(", ")

  // The thank-you page is for the browser that has just paid; a later visit from the account reads as a record.
  const record = !placedHere
  const f = order.fulfillment_status ?? ""
  const status = order.status === "canceled" ? t.order.status_cancelled
    : f === "delivered" ? t.order.status_delivered
    : f.includes("shipped") ? t.order.status_shipped
    : (f === "fulfilled" || f === "partially_fulfilled") && pickup ? t.order.status_ready
    : t.order.status_preparing

  return (
    <div className="wrap order-page">
      {record ? (
        <>
          <Link className="order-back" href={`/${locale}/account`}>{t.order.back}</Link>
          <h1 className="tabular">{fill(t.order.detail_title, { number: order.display_id })}</h1>
          <p className="muted">{fill(t.order.placed_on, { date: shortDate(order.created_at, locale) })}</p>
          <dl className="order-status"><dt>{t.account.status}</dt><dd>{status}</dd></dl>
        </>
      ) : (
        <>
          <span className="order-mark" aria-hidden />
          <h1>{t.order.title}</h1>
          <p className="tabular">{fill(t.order.number, { number: order.display_id })}</p>
          <p className="muted">{fill(t.order.email_sent, { email: order.email })}</p>
        </>
      )}
      <ul className="mini-lines">
        {order.items.map((i) => (
          <li key={i.id}>
            <div className="plate">{i.thumbnail && <Image src={i.thumbnail} alt="" width={128} height={128} />}</div>
            <div>
              <span className="title">{i.product_title}</span>{i.quantity > 1 && <span className="muted small"> × {i.quantity}</span>}
              {ringSizeLine(i.metadata?.ring_size, t.product) && <span className="line-ref muted small">{ringSizeLine(i.metadata?.ring_size, t.product)}</span>}
              {i.product_id && pieces.get(i.product_id)?.item_number && <span className="line-ref muted small tabular">{fill(t.product.item_number, { number: pieces.get(i.product_id)!.item_number! })}</span>}
            </div>
            <span className="tabular">{money(i.total, locale, order.currency_code)}</span>
          </li>
        ))}
      </ul>
      <dl className="totals">
        {record && (
          <>
            <dt>{t.bag.subtotal}</dt><dd className="tabular">{money(order.item_total, locale, order.currency_code)}</dd>
            <dt>{t.bag.delivery}</dt><dd className="tabular">{order.shipping_total ? money(order.shipping_total, locale, order.currency_code) : t.order.delivery_free}</dd>
          </>
        )}
        <dt className={record ? "grand" : undefined}>{t.bag.total}</dt>
        <dd className={record ? "grand tabular" : "tabular"}>{money(order.total, locale, order.currency_code)}</dd>
      </dl>
      {methodName && (
        <p>
          {pickup ? t.checkout.method_pickup : t.checkout.method_insured}
          <br />
          <span className="muted">{pickup ? t.checkout.pickup_at.replace("{place}", a?.address_1 ?? "") : address && `${t.checkout.delivery_to} ${address}`}</span>
        </p>
      )}
      {!record && <p className="muted">{pickup ? t.order.next_pickup : t.order.next}</p>}
      <Link className="more-link" href={`/${locale}/jewellery`}>{t.order.continue}</Link>
    </div>
  )
}
