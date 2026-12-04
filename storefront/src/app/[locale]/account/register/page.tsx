import Link from "next/link"
import { redirect } from "next/navigation"
import type { Metadata } from "next"
import type { Locale } from "@/lib/i18n"
import { getDictionary } from "@/lib/dictionary"
import { getCustomer } from "@/lib/data/customer"
import { RegisterForm } from "@/components/auth-forms"
import "@/components/info-shell.css"
import "../account.css"

export const dynamic = "force-dynamic"

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  return { title: (await getDictionary(locale as Locale)).account.create, robots: { index: false } }
}

export default async function RegisterPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params
  const locale = raw as Locale
  const [t, customer] = await Promise.all([getDictionary(locale), getCustomer()])
  if (customer) redirect(`/${locale}/account`)
  return (
    <div className="info acct">
      <header className="info-head">
        <div className="wrap">
          <h1>{t.account.create}</h1>
          <p className="acct-lead">{t.account.create_blurb}</p>
        </div>
      </header>
      <div className="wrap acct-out">
        <section className="acct-panel acct-panel--new" aria-label={t.account.create}>
          <RegisterForm t={t.account} locale={locale} />
          <div className="acct-switch">
            <p className="acct-kicker">{t.account.have_account}</p>
            <Link className="btn btn--quiet btn--block" href={`/${locale}/account`}>{t.account.sign_in}</Link>
          </div>
        </section>
      </div>
      {process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY && <p className="acct-protected">{t.account.protected}</p>}
    </div>
  )
}
