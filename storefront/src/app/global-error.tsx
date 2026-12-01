"use client"

import { useEffect, useState } from "react"
import { ERROR_TEXT } from "./error-text"

/**
 * Shown when the site frame itself (header, footer, menus) cannot load, for example when the shop's
 * server is unreachable. It replaces the whole page, so it carries its own document and a few inline styles.
 */
export default function GlobalError({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  const [locale, setLocale] = useState("en")
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    console.error(error)
    const first = window.location.pathname.split("/")[1]
    if (first && ERROR_TEXT[first]) setLocale(first)
  }, [error])
  const t = ERROR_TEXT[locale] || ERROR_TEXT.en
  return (
    <html lang={locale}>
      <body style={{ margin: 0, minHeight: "100vh", display: "grid", placeItems: "center", background: "#ffffff", color: "#1b2638", fontFamily: "system-ui, sans-serif" }}>
        <title>{t.title}</title>
        <main style={{ maxWidth: 520, padding: "48px 16px", textAlign: "center" }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- the image pipeline may be what failed */}
          <img src="/logo.png" alt="Rich & Rare" width={220} height={25} style={{ display: "block", margin: "0 auto 40px", height: "auto" }} />
          <h1 style={{ fontFamily: "\"Bodoni Moda\", Georgia, serif", fontWeight: 400, fontSize: 28, margin: "0 0 16px" }}>{t.title}</h1>
          <p style={{ color: "#4e5868", lineHeight: 1.6, margin: "0 0 32px" }}>{t.text}</p>
          {error.digest && <p style={{ color: "#4e5868", fontSize: 13, margin: "0 0 24px" }}>Ref. {error.digest}</p>}
          <button type="button" aria-disabled={busy || undefined}
            onClick={() => { if (busy) return; setBusy(true); retry(); setTimeout(() => setBusy(false), 1500) }}
            style={{ minHeight: 48, padding: "0 28px", border: "1px solid #1b2638", background: "#1b2638", color: "#ffffff", font: "inherit", fontSize: 15, borderRadius: 2, cursor: "pointer" }}>
            {busy ? t.retrying : t.retry}
          </button>
        </main>
      </body>
    </html>
  )
}
