"use client"

import { useParams } from "next/navigation"
import { useEffect, useRef, useState } from "react"
import { ERROR_TEXT } from "../error-text"

export default function ErrorPage({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  const { locale } = useParams<{ locale: string }>()
  const t = ERROR_TEXT[locale] || ERROR_TEXT.en
  const [busy, setBusy] = useState(false)
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => { console.error(error); heading.current?.focus() }, [error])
  return (
    <div className="wrap status-page" role="alert">
      <span className="order-mark" aria-hidden="true" />
      <h1 ref={heading} tabIndex={-1}>{t.title}</h1>
      <p>{t.text}</p>
      {error.digest && <p className="small muted tabular">Ref. {error.digest}</p>}
      <div className="status-actions">
        <button type="button" className="btn" aria-disabled={busy || undefined}
          onClick={() => { if (busy) return; setBusy(true); retry(); setTimeout(() => setBusy(false), 1500) }}>
          {busy ? t.retrying : t.retry}
        </button>
      </div>
    </div>
  )
}
