"use client"

import Script from "next/script"
import { useCallback, useEffect, useImperativeHandle, useRef, type Ref } from "react"

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || ""

type TurnstileApi = { render: (el: HTMLElement, o: Record<string, unknown>) => string; reset: (id?: string) => void; remove: (id?: string) => void }
// The appointment form declares window.turnstile too, so read it through a cast instead of declaring it again.
const api = () => (window as unknown as { turnstile?: TurnstileApi }).turnstile

export type TurnstileHandle = {
  /** The current token, or "" when there is none yet (or no widget is set up, as in local development). */
  token: () => string
  /** A token works once. Call this after every attempt so the next one gets a fresh check. */
  reset: () => void
}

/**
 * Cloudflare Turnstile check for a public form. It runs on its own in the background for most people and only
 * asks for a click when Cloudflare is unsure. The server checks the token again; this widget alone proves nothing.
 * Without a site key (local development) nothing is drawn and the token is empty.
 */
export function Turnstile({ handle, locale, action, onChange }: { handle: Ref<TurnstileHandle>; locale: string; action: string; onChange?: (hasToken: boolean) => void }) {
  const box = useRef<HTMLDivElement>(null)
  const id = useRef<string | undefined>(undefined)
  const value = useRef("")
  useImperativeHandle(handle, () => ({
    token: () => value.current,
    reset: () => { value.current = ""; onChange?.(false); if (id.current) api()?.reset(id.current) },
  }), [onChange])

  const render = useCallback(() => {
    if (!SITE_KEY || !box.current || !api() || id.current) return
    id.current = api()!.render(box.current, {
      sitekey: SITE_KEY, action, language: locale === "zh-cn" ? "zh-cn" : locale === "zh-hk" ? "zh-tw" : locale, theme: "auto", appearance: "interaction-only",
      callback: (t: string) => { value.current = t; onChange?.(true) },
      "expired-callback": () => { value.current = ""; onChange?.(false) },
      "error-callback": () => { value.current = ""; onChange?.(false) },
    })
  }, [action, locale, onChange])
  useEffect(() => {
    render()
    return () => { if (id.current) { api()?.remove(id.current); id.current = undefined } }
  }, [render])

  if (!SITE_KEY) return null
  return (
    <>
      <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit" strategy="afterInteractive" onReady={render} />
      <div ref={box} className="turnstile" />
    </>
  )
}
