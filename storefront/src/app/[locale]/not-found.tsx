import Link from "next/link"
import type { Metadata } from "next"
import { headers } from "next/headers"
import { isLocale, DEFAULT_LOCALE } from "@/lib/i18n"
import { getDictionary } from "@/lib/dictionary"

async function requestLocale() {
  const raw = (await headers()).get("x-rr-locale") ?? undefined
  return isLocale(raw) ? raw : DEFAULT_LOCALE
}

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getDictionary(await requestLocale())).error.not_found_title }
}

export default async function NotFound() {
  const locale = await requestLocale()
  const t = await getDictionary(locale)
  return (
    <div className="wrap status-page">
      <span className="order-mark" aria-hidden="true" />
      <h1>{t.error.not_found_title}</h1>
      <p>{t.error.not_found_text}</p>
      <div className="status-actions">
        <Link className="more-link" href={`/${locale}/jewellery`}>{t.nav.all_collections}</Link>
        <Link className="more-link" href={`/${locale}`}>{t.error.go_home}</Link>
      </div>
    </div>
  )
}
