"use client"

import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef } from "react"
import Script from "next/script"

/** Public site key. Empty on a developer's machine, where forms skip the check. */
export const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || ""

// Turnstile's own language codes for each site language.
const LANGUAGE: Record<string, string> = { en: "en", "zh-hk": "zh-tw", "zh-cn": "zh-cn", fr: "fr", es: "es", ja: "ja" }

type Api = {
  render: (el: HTMLElement, o: Record<string, unknown>) => string
  reset: (id?: string) => void
  remove: (id?: string) => void
}
declare global {
  interface Window { turnstile?: Api }
}

export type TurnstileHandle = {
  /** The visitor's current token, or "" while the check is not passed. */
  token: () => string
  /** A token works once. Call this after every submit that used it. */
  reset: () => void
}

/**
 * Cloudflare Turnstile check. Renders nothing without a site key.
 * onToken gets the token when the check passes and "" when it expires or fails.
 */
export const Turnstile = forwardRef<TurnstileHandle, { locale: string; onToken?: (token: string) => void; className?: string }>(
  function Turnstile({ locale, onToken, className }, ref) {
    const box = useRef<HTMLDivElement>(null)
    const id = useRef<string | undefined>(undefined)
    const current = useRef("")
    const notify = useRef(onToken)
    notify.current = onToken

    const set = (t: string) => { current.current = t; notify.current?.(t) }

    const render = useCallback(() => {
      if (!TURNSTILE_SITE_KEY || !box.current || !window.turnstile || id.current) return
      id.current = window.turnstile.render(box.current, {
        sitekey: TURNSTILE_SITE_KEY,
        language: LANGUAGE[locale] || "auto",
        callback: (t: string) => set(t),
        "expired-callback": () => set(""),
        "error-callback": () => set(""),
        "timeout-callback": () => set(""),
      })
    }, [locale])

    useEffect(() => {
      render()
      return () => {
        if (id.current) window.turnstile?.remove(id.current)
        id.current = undefined
      }
    }, [render])

    useImperativeHandle(ref, () => ({
      token: () => current.current,
      reset: () => {
        set("")
        if (id.current) window.turnstile?.reset(id.current)
      },
    }))

    if (!TURNSTILE_SITE_KEY) return null
    return (
      <>
        <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit" strategy="afterInteractive" onReady={render} />
        <div ref={box} className={className ? `turnstile ${className}` : "turnstile"} />
      </>
    )
  },
)
