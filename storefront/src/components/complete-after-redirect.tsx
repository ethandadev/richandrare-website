"use client"

import Link from "next/link"
import { useEffect, useRef, useState } from "react"
import { completeOrder } from "@/lib/actions/cart"

export function CompleteAfterRedirect({ locale, labels }: { locale: string; labels: { working: string; failed: string; back: string } }) {
  const [failed, setFailed] = useState(false)
  const once = useRef(false)
  useEffect(() => {
    if (once.current) return
    once.current = true
    completeOrder(locale).then((res) => res && !res.ok && setFailed(true)).catch(() => setFailed(true))
  }, [locale])
  return failed ? (
    <>
      <p role="alert">{labels.failed}</p>
      <Link className="btn btn--quiet" href={`/${locale}/bag`}>{labels.back}</Link>
    </>
  ) : (
    <p aria-busy="true">{labels.working}</p>
  )
}
