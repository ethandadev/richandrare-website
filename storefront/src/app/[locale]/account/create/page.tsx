import Link from "next/link"
import type { Metadata } from "next"
import type { Locale } from "@/lib/i18n"
import { getDictionary } from "@/lib/dictionary"
import { CreateAccountForm } from "@/components/auth-forms"

// The link carries a token in its address: never send it on to another site.
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  return { title: (await getDictionary(locale as Locale)).account.create_title, robots: { index: false }, referrer: "no-referrer" }
}

export default async function CreateAccountPage({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ token?: string }> }) {
  const { locale: raw } = await params
  const locale = raw as Locale
  const { token } = await searchParams
  const t = await getDictionary(locale)
  return (
    <div className="wrap narrow-page">
      <h1>{t.account.create_title}</h1>
      {token ? <CreateAccountForm t={t.account} token={token} locale={locale} /> : (
        <div className="auth-form">
          <p className="notice notice--alert" role="alert">{t.account.errors.link_expired}</p>
          <Link className="link-btn" href={`/${locale}/account`}>{t.account.start_again}</Link>
        </div>
      )}
    </div>
  )
}
