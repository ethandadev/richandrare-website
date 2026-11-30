"use client"

import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { LOCALES, LOCALE_NAMES, type Locale } from "@/lib/i18n"

export function switchPath(pathname: string, to: Locale) {
  const parts = pathname.split("/")
  parts[1] = to
  return parts.join("/") || `/${to}`
}

export function rememberLocale(l: Locale) {
  document.cookie = `rr_locale=${l}; path=/; max-age=${60 * 60 * 24 * 365}; samesite=lax`
}

export function LangSelect({ locale, label }: { locale: Locale; label: string }) {
  const pathname = usePathname()
  const search = useSearchParams()
  const router = useRouter()
  return (
    <label className="lang-select">
      <span className="sr-only">{label}</span>
      <select
        value={locale}
        onChange={(e) => {
          const to = e.target.value as Locale
          rememberLocale(to)
          const q = search.toString()
          router.push(switchPath(pathname, to) + (q ? `?${q}` : ""))
        }}
      >
        {LOCALES.map((l) => (
          <option key={l} value={l} lang={l}>{LOCALE_NAMES[l]}</option>
        ))}
      </select>
    </label>
  )
}
