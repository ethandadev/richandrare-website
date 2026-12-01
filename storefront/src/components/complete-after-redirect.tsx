"use client"

import Link from "next/link"
import { useEffect, useRef, useState } from "react"
import { completeOrder } from "@/lib/actions/cart"

type Labels = { working: string; failed: string; back: string; empty: string }

export function CompleteAfterRedirect({ locale, labels }: { locale: string; labels: Labels }) {
  const [state, setState] = useState<"working" | "failed" | "empty">("working")
  const once = useRef(false)
  useEffect(() => {
    if (once.current) return
    once.current = true
    completeOrder(locale)
      .then((res) => res && !res.ok && setState(res.error === "no_cart" ? "empty" : "failed"))
      .catch(() => setState("failed"))
  }, [locale])
  if (state === "working") return <p aria-busy="true">{labels.working}</p>
  return (
    <>
      <p role="alert">{state === "empty" ? labels.empty : labels.failed}</p>
      <Link className="link-btn" href={`/${locale}/bag`}>{labels.back}</Link>
    </>
  )
}
