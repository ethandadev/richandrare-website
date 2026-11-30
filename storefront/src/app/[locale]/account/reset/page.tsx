import type { Metadata } from "next"
import type { Locale } from "@/lib/i18n"
import { getDictionary } from "@/lib/dictionary"
import { ResetPasswordForm, ResetRequestForm } from "@/components/auth-forms"

// The reset link carries a token in its address: never send it on to another site.
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  return { title: (await getDictionary(locale as Locale)).account.reset_title, robots: { index: false }, referrer: "no-referrer" }
}

export default async function ResetPage({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ token?: string; email?: string }> }) {
  const { locale: raw } = await params
  const locale = raw as Locale
  const { token, email } = await searchParams
  const t = await getDictionary(locale)
  return (
    <div className="wrap narrow-page">
      <h1>{t.account.reset_title}</h1>
      {token && email ? <ResetPasswordForm t={t.account} token={token} email={email} locale={locale} /> : <ResetRequestForm t={t.account} locale={locale} />}
    </div>
  )
}
