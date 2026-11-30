"use client"

import { useParams } from "next/navigation"
import { useEffect, useRef, useState } from "react"

/* Kept here so the error page works even when the dictionaries can't load. Same text as error.* in the dictionaries. */
const TEXT: Record<string, { title: string; text: string; retry: string; retrying: string }> = {
  en: { title: "This page could not be loaded", text: "Please try again. If it keeps happening, write to cs@richandrare.com.", retry: "Try again", retrying: "Loading…" },
  "zh-hk": { title: "未能載入此頁面", text: "請再試一次。如問題持續，請電郵 cs@richandrare.com。", retry: "重試", retrying: "載入中…" },
  "zh-cn": { title: "未能加载此页面", text: "请再试一次。如问题持续，请发邮件至 cs@richandrare.com。", retry: "重试", retrying: "加载中…" },
  fr: { title: "Cette page n'a pas pu être chargée", text: "Veuillez réessayer. Si le problème persiste, écrivez à cs@richandrare.com.", retry: "Réessayer", retrying: "Chargement…" },
  es: { title: "No se ha podido cargar esta página", text: "Inténtalo de nuevo. Si sigue ocurriendo, escribe a cs@richandrare.com.", retry: "Reintentar", retrying: "Cargando…" },
  ja: { title: "ページを読み込めませんでした", text: "もう一度お試しください。解決しない場合は cs@richandrare.com までご連絡ください。", retry: "再試行", retrying: "読み込み中…" },
}

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const { locale } = useParams<{ locale: string }>()
  const t = TEXT[locale] || TEXT.en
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
          onClick={() => { if (busy) return; setBusy(true); reset(); setTimeout(() => setBusy(false), 1500) }}>
          {busy ? t.retrying : t.retry}
        </button>
      </div>
    </div>
  )
}
