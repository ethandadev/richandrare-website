import Link from "next/link"
import { countryName } from "@/lib/countries"
import Image from "next/image"
import type { Metadata } from "next"
import type { Locale } from "@/lib/i18n"
import { getDictionary } from "@/lib/dictionary"
import { getCustomer, getOrders, getWishlistIds } from "@/lib/data/customer"
import { fill, money, shortDate } from "@/lib/format"
import { RegisterForm, SignInForm, SignOutButton } from "@/components/auth-forms"
import "@/components/info-shell.css"
import "./account.css"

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
      <div className="info acct">
        <header className="info-head">
          <div className="wrap">
            <h1>{t.account.title}</h1>
            <p className="acct-lead">{t.account.signed_out_lead}</p>
          </div>
        </header>
        <div className="wrap acct-out">
          <section className="acct-panel acct-panel--in" aria-label={t.account.sign_in}>
            <p className="acct-kicker">{t.account.have_account}</p>
            <SignInForm t={t.account} locale={locale} next={next} />
          </section>
          <section className="acct-panel acct-panel--new" aria-label={t.account.create}>
            <p className="acct-kicker">{t.account.no_account}</p>
            <RegisterForm t={t.account} locale={locale} />
          </section>
        </div>
        {process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY && <p className="acct-protected">{t.account.protected}</p>}
      </div>
    )
  }

  const [orders, wished] = await Promise.all([getOrders().catch(() => null), getWishlistIds().catch(() => [] as string[])])
  const name = (/^(zh|ja)/.test(locale) ? [customer.last_name, customer.first_name] : [customer.first_name, customer.last_name]).filter(Boolean).join(" ")
  const href = (p: string) => `/${locale}${p}`
  const count = (n: number) => fill(n === 1 ? t.account.piece_in_order : t.account.pieces_in_order, { count: n })
  return (
    <div className="info acct">
      <header className="info-head acct-head">
        <div className="wrap">
          <p className="info-kicker">{t.account.title}</p>
          <h1>{name || t.account.title}</h1>
          <p className="acct-email">{fill(t.account.hello, { email: customer.email })}</p>
          <SignOutButton t={t.account} locale={locale} />
        </div>
      </header>
      <div className="wrap acct-in">
        <nav className="info-nav acct-nav" aria-label={t.account.title}>
          <ul>
            <li><a href="#orders-h">{t.account.orders}</a></li>
            <li><Link href={href("/wishlist")}>{t.wishlist.title}</Link></li>
            {customer.addresses.length > 0 && <li><a href="#addr-h">{t.account.addresses}</a></li>}
            <li><Link href={href("/client-service#appointment")}>{t.footer.appointment}</Link></li>
          </ul>
        </nav>
        <div className="acct-main">
          <section className="acct-block" aria-labelledby="orders-h">
            <h2 id="orders-h">{t.account.orders}</h2>
            {orders === null ? (
              <div className="empty"><p>{t.bag.error}</p><Link className="more-link" href={href("/account")}>{t.error.retry}</Link></div>
            ) : orders.length === 0 ? (
              <div className="acct-empty">
                <p className="muted">{t.account.no_orders}</p>
                <Link className="more-link" href={href("/jewellery")}>{t.bag.empty_action}</Link>
              </div>
            ) : (
              <ul className="order-rows">
                {orders.map((o) => (
                  <li key={o.id}>
                    <Link href={href(`/order/${o.id}`)}>
                      <span className="order-thumb">{o.items[0]?.thumbnail && <Image src={o.items[0].thumbnail} alt="" width={128} height={128} />}</span>
                      <span className="order-info">
                        <span className="order-no tabular">{fill(t.order.detail_title, { number: o.display_id })}</span>
                        <span className="muted small tabular">{shortDate(o.created_at, locale)} · {count(o.items.length)}</span>
                      </span>
                      <span className="order-total tabular">{money(o.total, locale, o.currency_code)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="acct-block" aria-labelledby="wish-h">
            <h2 id="wish-h">{t.wishlist.title}</h2>
            <div className="acct-line">
              <p className="muted tabular">{wished.length ? fill(t.account.wishlist_pieces, { count: wished.length }) : t.wishlist.empty}</p>
              <Link className="more-link" href={href("/wishlist")}>{t.wishlist.title}</Link>
            </div>
          </section>

          {/* Checkout does not save addresses yet, so the section shows only when the account has some (added by staff). */}
          {customer.addresses.length > 0 && (
            <section className="acct-block" aria-labelledby="addr-h">
              <h2 id="addr-h">{t.account.addresses}</h2>
              <ul className="addr-list">
                {customer.addresses.map((a) => (
                  <li key={a.id}>
                    {a.first_name} {a.last_name}<br />
                    {a.address_1}{a.address_2 ? `, ${a.address_2}` : ""}<br />
                    {[a.city, a.postal_code, a.country_code ? countryName(a.country_code, locale) : ""].filter(Boolean).join(" ")}
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section className="acct-block acct-help" aria-labelledby="help-h">
            <h2 id="help-h">{t.account.help}</h2>
            <div className="acct-line">
              <Link className="more-link" href={href("/client-service#appointment")}>{t.footer.appointment}</Link>
              <Link className="more-link" href={href("/client-service")}>{t.footer.contact}</Link>
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
