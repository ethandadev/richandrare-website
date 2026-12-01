"use client"

import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { HTML_LANG, LOCALES, LOCALE_NAMES, type Locale } from "@/lib/i18n"
import "./lang-picker.css"

export function switchPath(pathname: string, to: Locale) {
  const parts = pathname.split("/")
  parts[1] = to
  return parts.join("/") || `/${to}`
}

export function rememberLocale(l: Locale) {
  document.cookie = `rr_locale=${l}; path=/; max-age=${60 * 60 * 24 * 365}; samesite=lax`
}

type Placement = { v: "down" | "up"; h: "start" | "end" }

/**
 * Language picker: a quiet text button that opens a listbox of the six languages, each in its own script.
 * "popover" floats a small panel (flipping up near the bottom of the viewport, as in the footer);
 * "inline" expands the list in place, for the mobile drawer.
 */
export function LangSelect({ locale, label, variant = "popover" }: { locale: Locale; label: string; variant?: "popover" | "inline" }) {
  const pathname = usePathname()
  const search = useSearchParams()
  const router = useRouter()
  const id = useId()
  const rootRef = useRef<HTMLDivElement>(null)
  const btnRef = useRef<HTMLButtonElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(() => LOCALES.indexOf(locale))
  const [place, setPlace] = useState<Placement>({ v: "down", h: "start" })
  const typed = useRef({ text: "", at: 0 })

  const close = useCallback((focusButton: boolean) => {
    setOpen(false)
    if (focusButton) btnRef.current?.focus()
  }, [])

  const openList = () => {
    setActive(LOCALES.indexOf(locale))
    setPlace({ v: "down", h: "start" })
    setOpen(true)
  }

  const choose = (to: Locale) => {
    close(true)
    if (to === locale) return
    rememberLocale(to)
    const q = search.toString()
    router.push(switchPath(pathname, to) + (q ? `?${q}` : ""))
  }

  // Keep the panel inside the viewport: open upward near the bottom, align right near the right edge.
  useLayoutEffect(() => {
    if (!open || variant !== "popover" || !listRef.current || !btnRef.current) return
    const panel = listRef.current.getBoundingClientRect()
    const btn = btnRef.current.getBoundingClientRect()
    const gap = 8
    const up = panel.bottom > window.innerHeight - gap && btn.top - panel.height - gap > 0
    const end = panel.right > document.documentElement.clientWidth - gap
    if (up || end) setPlace({ v: up ? "up" : "down", h: end ? "end" : "start" })
  }, [open, variant])

  // Roving focus follows the active option.
  useEffect(() => {
    if (!open) return
    listRef.current?.querySelectorAll<HTMLElement>("[role=option]")[active]?.focus({ preventScroll: variant === "popover" })
  }, [open, active, variant])

  // A click or tap anywhere else closes it.
  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) close(false)
    }
    document.addEventListener("pointerdown", onDown)
    return () => document.removeEventListener("pointerdown", onDown)
  }, [open, close])

  const onButtonKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault()
      openList()
    }
  }

  const onListKey = (e: KeyboardEvent<HTMLUListElement>) => {
    const last = LOCALES.length - 1
    switch (e.key) {
      case "ArrowDown": e.preventDefault(); setActive((i) => (i >= last ? 0 : i + 1)); return
      case "ArrowUp": e.preventDefault(); setActive((i) => (i <= 0 ? last : i - 1)); return
      case "Home": e.preventDefault(); setActive(0); return
      case "End": e.preventDefault(); setActive(last); return
      case "Enter":
      case " ": e.preventDefault(); choose(LOCALES[active]); return
      // Escape closes the list only, not the drawer around it: React listens on the document too,
      // so the drawer's own document listener has to be stopped, not just the bubbling.
      case "Escape": e.preventDefault(); e.nativeEvent.stopImmediatePropagation(); close(true); return
      // Tab leaves from the button's place in the page order; Shift+Tab lands on the button itself.
      case "Tab":
        if (e.shiftKey) { e.preventDefault(); close(true) } else { btnRef.current?.focus(); setOpen(false) }
        return
    }
    // Type-ahead on the language names.
    if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      const now = Date.now()
      typed.current.text = (now - typed.current.at > 600 ? "" : typed.current.text) + e.key.toLocaleLowerCase()
      typed.current.at = now
      const hit = LOCALES.findIndex((l) => LOCALE_NAMES[l].toLocaleLowerCase().startsWith(typed.current.text))
      if (hit >= 0) setActive(hit)
    }
  }

  const listId = `${id}-list`
  return (
    <div ref={rootRef} className="lang-picker" data-variant={variant} data-open={open}>
      <button
        ref={btnRef}
        type="button"
        className="lang-picker-btn"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        onClick={() => (open ? close(false) : openList())}
        onKeyDown={onButtonKey}
      >
        <span className="sr-only">{label} </span>
        <span lang={HTML_LANG[locale]}>{LOCALE_NAMES[locale]}</span>
        <svg className="lang-picker-chev" viewBox="0 0 10 6" width="10" height="6" aria-hidden focusable="false">
          <path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1" />
        </svg>
      </button>
      {open && (
        <ul
          ref={listRef}
          id={listId}
          role="listbox"
          aria-label={label}
          className="lang-picker-list"
          data-v={place.v}
          data-h={place.h}
          onKeyDown={onListKey}
        >
          {LOCALES.map((l, i) => (
            <li
              key={l}
              role="option"
              tabIndex={i === active ? 0 : -1}
              aria-selected={l === locale}
              aria-current={l === locale ? "true" : undefined}
              lang={HTML_LANG[l]}
              onClick={() => choose(l)}
            >
              <span>{LOCALE_NAMES[l]}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
