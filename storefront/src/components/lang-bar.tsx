"use client"

import { useEffect, useRef, useState } from "react"
import { usePathname, useRouter } from "next/navigation"
import { HTML_LANG, matchLocale, type Locale } from "@/lib/i18n"
import type { Dictionary } from "@/lib/dictionary"
import { rememberLocale, switchPath } from "./lang-select"

const MACHINE: Locale[] = ["fr", "es", "ja"]

/** The offer to switch, written in the language it offers ("本網站亦提供繁體中文版本。" / "切換"). */
export type LangOffers = Record<Locale, { suggest: string; switch: string }>

/**
 * Suggests the visitor's own language once; never switches by itself. Also flags machine-drafted languages.
 * The offer is for someone who may not read this page, so it is written and marked in their language;
 * "Stay in this language" is for someone who does, so it stays in the page's language.
 * While shown, the bar's height is published as --lang-bar-h so the page can end above it.
 */
export function LangBar({ locale, t, closeLabel, offers }: { locale: Locale; t: Dictionary["lang"]; closeLabel: string; offers: LangOffers }) {
  const [suggest, setSuggest] = useState<Locale | null>(null)
  const [noteHidden, setNoteHidden] = useState(true)
  const bar = useRef<HTMLDivElement>(null)
  const pathname = usePathname()
  const router = useRouter()

  useEffect(() => {
    let dismissed = false
    try {
      dismissed = localStorage.getItem("rr_lang_dismissed") === "1"
    } catch {}
    try {
      setNoteHidden(sessionStorage.getItem("rr_machine_note") === "1")
    } catch {
      setNoteHidden(false)
    }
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

  const showNote = MACHINE.includes(locale) && !noteHidden
  const shown = !!suggest || showNote

  useEffect(() => {
    const el = bar.current
    if (!shown || !el) return
    const root = document.documentElement
    const publish = () => root.style.setProperty("--lang-bar-h", `${Math.ceil(el.getBoundingClientRect().height)}px`)
    publish()
    const ro = new ResizeObserver(publish)
    ro.observe(el)
    return () => {
      ro.disconnect()
      root.style.removeProperty("--lang-bar-h")
    }
  }, [shown])

  if (!shown) return null
  const close = () => {
    if (suggest) dismiss()
    try {
      sessionStorage.setItem("rr_machine_note", "1")
    } catch {}
    setNoteHidden(true)
  }
  return (
    <div ref={bar} className="lang-bar" role="region" aria-label={t.label}>
      <div className="wrap">
        {showNote && <span>{t.machine}</span>}
        {suggest && (
          <>
            <span lang={HTML_LANG[suggest]}>{offers[suggest].suggest}</span>
            <button
              type="button"
              className="link-btn"
              lang={HTML_LANG[suggest]}
              onClick={() => {
                rememberLocale(suggest)
                router.push(switchPath(pathname, suggest))
              }}
            >
              {offers[suggest].switch}
            </button>
          </>
        )}
        <button type="button" className="link-btn lang-bar-close" onClick={close}>{suggest ? t.dismiss : closeLabel}</button>
      </div>
    </div>
  )
}
