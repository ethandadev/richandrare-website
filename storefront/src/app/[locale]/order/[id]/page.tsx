import Link from "next/link"
import Image from "next/image"
import type { Metadata } from "next"
import { HTML_LANG, type Locale } from "@/lib/i18n"
import { getDictionary } from "@/lib/dictionary"
import { medusa } from "@/lib/medusa"
import { getCustomer } from "@/lib/data/customer"
import { getLastOrderId } from "@/lib/data/session"
import { fill, money } from "@/lib/format"

export const dynamic = "force-dynamic"
export const metadata: Metadata = { robots: { index: false } }

type Order = {
  id: string
  display_id: number
  email: string
  customer_id: string | null
  currency_code: string
  total: number
  item_total: number
  items: { id: string; product_title: string; quantity: number; total: number; thumbnail: string | null }[]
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
        query: { fields: "id,display_id,email,customer_id,currency_code,total,item_total,*items,*shipping_address,*shipping_methods" },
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
  const owner = !placedHere && order.customer_id ? (await getCustomer().catch(() => null))?.id === order.customer_id : false
  if (!placedHere && !owner) {
    return (
      <div className="wrap order-page">
        <span className="order-mark" aria-hidden />
        <h1>{t.order.title}</h1>
        <p className="tabular">{fill(t.order.number, { number: order.display_id })}</p>
        <p className="muted">{fill(t.order.email_sent, { email: maskEmail(order.email) })}</p>
        <p><Link className="link-btn" href={`/${locale}/account`}>{t.order.sign_in_details}</Link></p>
      </div>
    )
  }

  const methodName = order.shipping_methods?.[0]?.name ?? ""
  // Checkout stores the choice on the shipping method (the store API hides order metadata);
  // the name test covers orders placed before that.
  const chosen = order.shipping_methods?.[0]?.data?.delivery
  const pickup = chosen ? chosen === "pickup" : /pickup|collect/i.test(methodName)
  const a = order.shipping_address
  const country = a?.country_code ? new Intl.DisplayNames([HTML_LANG[locale]], { type: "region" }).of(a.country_code.toUpperCase()) : ""
  const address = [a?.address_1, a?.address_2, a?.city, a?.postal_code, country].filter(Boolean).join(", ")

  return (
    <div className="wrap order-page">
      <span className="order-mark" aria-hidden />
      <h1>{t.order.title}</h1>
      <p className="tabular">{fill(t.order.number, { number: order.display_id })}</p>
      <p className="muted">{fill(t.order.email_sent, { email: order.email })}</p>
      <ul className="mini-lines">
        {order.items.map((i) => (
          <li key={i.id}>
            <div className="plate">{i.thumbnail && <Image src={i.thumbnail} alt="" width={128} height={128} />}</div>
            <div><span className="title">{i.product_title}</span>{i.quantity > 1 && <span className="muted small"> × {i.quantity}</span>}</div>
            <span className="tabular">{money(i.total, locale, order.currency_code)}</span>
          </li>
        ))}
      </ul>
      <dl className="totals">
        <dt>{t.bag.total}</dt><dd className="tabular">{money(order.total, locale, order.currency_code)}</dd>
      </dl>
      {methodName && (
        <p>
          {pickup ? t.checkout.method_pickup : t.checkout.method_insured}
          <br />
          <span className="muted">{pickup ? t.checkout.pickup_at : address && `${t.checkout.delivery_to} ${address}`}</span>
        </p>
      )}
      <p className="muted">{pickup ? t.order.next_pickup : t.order.next}</p>
      <Link className="more-link" href={`/${locale}/jewellery`}>{t.order.continue}</Link>
    </div>
  )
}
