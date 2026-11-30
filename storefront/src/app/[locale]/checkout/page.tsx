import Link from "next/link"
import Image from "next/image"
import { redirect } from "next/navigation"
import type { Metadata } from "next"
import { HTML_LANG, type Locale } from "@/lib/i18n"
import { getDictionary } from "@/lib/dictionary"
import { getCart } from "@/lib/data/cart"
import { getCustomer } from "@/lib/data/customer"
import { getSettings } from "@/lib/data/content"
import { money } from "@/lib/format"
import { CheckoutForm } from "@/components/checkout-form"

export const dynamic = "force-dynamic"

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  return { title: (await getDictionary(locale as Locale)).checkout.title, robots: { index: false } }
}

export default async function CheckoutPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params
  const locale = raw as Locale
  const [t, cart, customer, settings] = await Promise.all([getDictionary(locale), getCart(locale), getCustomer(), getSettings(locale)])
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
    gift_message: String(cart.metadata?.gift_message ?? ""),
  }
  const ready = !!cart.email && !!method
  const total = money(cart.total, locale, cart.currency_code)
  const regionNames = new Intl.DisplayNames([HTML_LANG[locale]], { type: "region" })
  const countries = (cart.region?.countries ?? [])
    .map((c) => ({ code: c.iso_2, name: regionNames.of(c.iso_2.toUpperCase()) ?? c.iso_2 }))
    .sort((x, y) => x.name.localeCompare(y.name, HTML_LANG[locale]))

  return (
    <div className="wrap">
      <header className="page-head checkout-head">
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
            dutiesNotice={settings.duties_notice ?? ""}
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
        </aside>
      </div>
    </div>
  )
}
