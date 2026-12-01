import Link from "next/link"
import Image from "next/image"
import type { Metadata } from "next"
import { HTML_LANG, type Locale } from "@/lib/i18n"
import { getDictionary } from "@/lib/dictionary"
import { getCustomer, getOrders } from "@/lib/data/customer"
import { fill, money, shortDate } from "@/lib/format"
import { RegisterForm, SignInForm, SignOutButton } from "@/components/auth-forms"

export const dynamic = "force-dynamic"

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  return { title: (await getDictionary(locale as Locale)).account.title, robots: { index: false } }
}

export default async function AccountPage({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ next?: string }> }) {
  const { locale: raw } = await params
  const locale = raw as Locale
  const { next } = await searchParams
  const [t, customer] = await Promise.all([getDictionary(locale), getCustomer()])

  if (!customer) {
    return (
      <div className="wrap">
        <header className="page-head"><h1>{t.account.title}</h1></header>
        <div className="auth-grid">
          <SignInForm t={t.account} locale={locale} next={next} />
          <div className="auth-rule" aria-hidden />
          <div>
            <p className="muted auth-lead">{t.account.no_account}</p>
            <RegisterForm t={t.account} locale={locale} />
          </div>
        </div>
      </div>
    )
  }

  const orders = await getOrders().catch(() => null)
  return (
    <div className="wrap">
      <header className="page-head account-head">
        <div>
          <h1>{(/^(zh|ja)/.test(locale) ? [customer.last_name, customer.first_name] : [customer.first_name, customer.last_name]).filter(Boolean).join(" ") || t.account.title}</h1>
          <p className="muted">{fill(t.account.hello, { email: customer.email })}</p>
        </div>
        <SignOutButton t={t.account} locale={locale} />
      </header>
      <section className="account-section" aria-labelledby="orders-h">
        <h2 id="orders-h">{t.account.orders}</h2>
        {orders === null ? (
          <div className="empty"><p>{t.bag.error}</p><Link className="more-link" href={`/${locale}/account`}>{t.error.retry}</Link></div>
        ) : orders.length === 0 ? (
          <div className="empty"><p className="muted">{t.account.no_orders}</p><Link className="more-link" href={`/${locale}/jewellery`}>{t.bag.empty_action}</Link></div>
        ) : (
          <ul className="order-list">
            {orders.map((o) => (
              <li key={o.id}>
                <Link href={`/${locale}/order/${o.id}`}>
                  <span className="thumbs-mini">
                    {o.items.slice(0, 3).map((i) => i.thumbnail && <Image key={i.id} src={i.thumbnail} alt="" width={64} height={64} />)}
                  </span>
                  <span className="tabular">{fill(t.account.order_line, { number: o.display_id, date: shortDate(o.created_at, locale) })}</span>
                  <span className="tabular">{money(o.total, locale, o.currency_code)}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
      {/* Checkout does not save addresses yet, so the section shows only when the account has some (added by staff). */}
      {customer.addresses.length > 0 && (
        <section className="account-section" aria-labelledby="addr-h">
          <h2 id="addr-h">{t.account.addresses}</h2>
          <ul className="addr-list">
            {customer.addresses.map((a) => (
              <li key={a.id}>
                {a.first_name} {a.last_name}<br />
                {a.address_1}{a.address_2 ? `, ${a.address_2}` : ""}<br />
                {[a.city, a.postal_code, a.country_code ? new Intl.DisplayNames([HTML_LANG[locale]], { type: "region" }).of(a.country_code.toUpperCase()) : ""].filter(Boolean).join(" ")}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
