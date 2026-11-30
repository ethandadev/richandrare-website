import Link from "next/link"
import Image from "next/image"
import type { Metadata } from "next"
import type { Locale } from "@/lib/i18n"
import { getDictionary } from "@/lib/dictionary"
import { medusa } from "@/lib/medusa"
import { fill, money } from "@/lib/format"

export const dynamic = "force-dynamic"
export const metadata: Metadata = { robots: { index: false } }

type Order = {
  id: string
  display_id: number
  email: string
  currency_code: string
  total: number
  item_total: number
  items: { id: string; product_title: string; quantity: number; total: number; thumbnail: string | null }[]
  shipping_address: { address_1: string; city: string; country_code: string } | null
  shipping_methods: { name: string }[]
}

export default async function OrderPage({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const { locale: raw, id } = await params
  const locale = raw as Locale
  const t = await getDictionary(locale)
  let order: Order | null = null
  if (/^order_[A-Za-z0-9]+$/.test(id)) {
    try {
      order = (await medusa<{ order: Order }>(`/store/orders/${id}`, {
        query: { fields: "id,display_id,email,currency_code,total,item_total,*items,*shipping_address,*shipping_methods" },
        auth: true,
      })).order
    } catch {}
  }
  if (!order) {
    return (
      <div className="wrap narrow-page">
        <h1>{t.order.not_found}</h1>
        <Link className="btn btn--quiet" href={`/${locale}`}>{t.error.go_home}</Link>
      </div>
    )
  }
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
      <p className="muted">{t.order.next}</p>
      <Link className="btn btn--quiet" href={`/${locale}/jewellery`}>{t.order.continue}</Link>
    </div>
  )
}
