import Link from "next/link"
import { countryList } from "@/lib/countries"
import Image from "next/image"
import { redirect } from "next/navigation"
import type { Metadata } from "next"
import type { Locale } from "@/lib/i18n"
import { getDictionary } from "@/lib/dictionary"
import { getCart } from "@/lib/data/cart"
import { getCustomer } from "@/lib/data/customer"
import { getBoutiques, getSettings } from "@/lib/data/content"
import { fill, money } from "@/lib/format"
import { ringSizeLine } from "@/lib/ring-sizes"
import { getPieces } from "@/lib/data/catalog"
import { CheckoutForm } from "@/components/checkout-form"
import "@/components/commerce.css"
import { ServiceLinks } from "@/components/service-links"
import { summaryServices } from "@/components/summary-services"

export const dynamic = "force-dynamic"

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  return { title: (await getDictionary(locale as Locale)).checkout.title, robots: { index: false } }
}

export default async function CheckoutPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params
  const locale = raw as Locale
  const [t, cart, customer, settings] = await Promise.all([getDictionary(locale), getCart(locale), getCustomer(), getSettings(locale)])
  const boutiques = await getBoutiques(locale).catch(() => [])
  const pickupBoutiques = boutiques.filter((b) => b.accepts_pickup).map((b) => ({ handle: b.handle, name: b.name, address: b.address }))
  if (!cart || !cart.items.length) redirect(`/${locale}/bag`)
  const href = (p: string) => `/${locale}${p}`
  const a = cart.shipping_address
  const method = cart.shipping_methods?.[0]
  const isPickup = !!method && /pickup|collect/i.test(method.name)
  const initial = {
    email: cart.email || customer?.email || "",
    first_name: a?.first_name || customer?.first_name || "",
    last_name: a?.last_name || customer?.last_name || "",
    phone: a?.phone || "",
    address_1: isPickup ? "" : a?.address_1 || "",
    address_2: isPickup ? "" : a?.address_2 || "",
    city: isPickup ? "" : a?.city || "",
    province: isPickup ? "" : a?.province || "",
    postal_code: isPickup ? "" : a?.postal_code || "",
    country_code: isPickup ? "" : a?.country_code || "",
    method: (isPickup ? "pickup" : "insured") as "pickup" | "insured",
    boutique: typeof method?.data?.pickup === "string" ? method.data.pickup : "",
    gift_message: String(cart.metadata?.gift_message ?? ""),
    // Ticks given earlier come back after a refresh, so pressing Change and Continue never drops them.
    duties_ack: !isPickup && typeof cart.metadata?.duties_acknowledged === "string" && cart.metadata.duties_acknowledged !== "not_needed",
    marketing: cart.metadata?.marketing_opt_in === true,
  }
  const ready = !!cart.email && !!method
  const total = money(cart.total, locale, cart.currency_code)
  // Shown before payment whatever staff have typed, so it can never be empty.
  const dutiesNotice = settings.duties_notice || t.bag.duties_default
  const pieces = await getPieces([...new Set(cart.items.map((i) => i.product_id))], locale).catch(() => new Map())
  const countries = countryList((cart.region?.countries ?? []).map((c) => c.iso_2), locale)

  return (
    <div className="wrap">
      <header className="page-head page-head--compact checkout-head">
        <Link className="small" href={href("/bag")}>{t.checkout.back_to_bag}</Link>
        <h1>{t.checkout.title}</h1>
      </header>
      <div className="two-col two-col--tight checkout">
        <div>
          <CheckoutForm
            locale={locale}
            t={t.checkout}
            privacyHref={href("/info/privacy")}
            termsHref={href("/info/terms")}
            countries={countries}
            dutiesNotice={dutiesNotice}
            pickupBoutiques={pickupBoutiques}
            initial={initial}
            ready={ready}
            totalLabel={total}
          />
        </div>
        <aside className="summary" aria-label={t.checkout.order_summary}>
          <h2 className="summary-title">{t.checkout.order_summary}</h2>
          <ul className="mini-lines">
            {cart.items.map((i) => (
              <li key={i.id}>
                <div className="plate">{i.thumbnail && <Image src={i.thumbnail} alt="" width={128} height={128} />}</div>
                <div>
                  <span className="title">{i.product_title}</span>
                  {i.quantity > 1 && <span className="muted small"> × {i.quantity}</span>}
                  {ringSizeLine(i.metadata?.ring_size, t.product) && <span className="line-ref muted small">{ringSizeLine(i.metadata?.ring_size, t.product)}</span>}
                  {pieces.get(i.product_id)?.item_number && <span className="line-ref muted small tabular">{fill(t.product.item_number, { number: pieces.get(i.product_id)!.item_number! })}</span>}
                </div>
                <span className="tabular">{money(i.total, locale, cart.currency_code)}</span>
              </li>
            ))}
          </ul>
          <dl className="totals">
            <dt>{t.bag.subtotal}</dt><dd>{money(cart.item_total, locale, cart.currency_code)}</dd>
            <dt>{t.bag.delivery}</dt><dd>{t.bag.free}</dd>
            <dt className="grand">{t.bag.total}</dt><dd className="grand">{total}</dd>
          </dl>
          <ServiceLinks items={summaryServices(t, settings, href)} />
          <div className="summary-note small">
            <strong>{t.bag.duties_title}</strong>
            <p>{dutiesNotice}</p>
          </div>
        </aside>
      </div>
    </div>
  )
}
