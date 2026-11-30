"use client"

import { useEffect, useState } from "react"
import { usePathname, useRouter } from "next/navigation"
import { LOCALE_NAMES, matchLocale, type Locale } from "@/lib/i18n"
import type { Dictionary } from "@/lib/dictionary"
import { rememberLocale, switchPath } from "./lang-select"

const MACHINE: Locale[] = ["fr", "es", "ja"]

/** Suggests the visitor's own language once; never switches by itself. Also flags machine-drafted languages. */
export function LangBar({ locale, t }: { locale: Locale; t: Dictionary["lang"] }) {
  const [suggest, setSuggest] = useState<Locale | null>(null)
  const pathname = usePathname()
  const router = useRouter()

  useEffect(() => {
    let dismissed = false
    try {
      dismissed = localStorage.getItem("rr_lang_dismissed") === "1"
    } catch {}
    if (dismissed || document.cookie.includes("rr_locale=")) return
    const m = matchLocale(navigator.languages?.join(",") || navigator.language)
    if (m && m !== locale) setSuggest(m)
  }, [locale])

  const dismiss = () => {
    try {
      localStorage.setItem("rr_lang_dismissed", "1")
    } catch {}
    rememberLocale(locale)
    setSuggest(null)
  }

  if (!suggest && !MACHINE.includes(locale)) return null
  return (
    <div className="lang-bar" role="region" aria-label="Language">
      <div className="wrap">
        {MACHINE.includes(locale) && <span>{t.machine}</span>}
        {suggest && (
          <>
            <span lang={suggest}>{t.suggest.replace("{language}", LOCALE_NAMES[suggest])}</span>
            <button
              type="button"
              className="link-btn"
              lang={suggest}
              onClick={() => {
                rememberLocale(suggest)
                router.push(switchPath(pathname, suggest))
              }}
            >
              {t.switch}: {LOCALE_NAMES[suggest]}
            </button>
            <button type="button" className="link-btn" onClick={dismiss}>{t.dismiss}</button>
          </>
        )}
      </div>
    </div>
  )
}
