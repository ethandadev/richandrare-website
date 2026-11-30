"use client"

import { useRef, useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { updateLine } from "@/lib/actions/cart"

type Labels = { quantity: string; remove: string; removing: string; error: string }

export function BagLineControls({ lineId, quantity, labels }: { lineId: string; quantity: number; labels: Labels }) {
  const [pending, start] = useTransition()
  const [removing, setRemoving] = useState(false)
  const [error, setError] = useState(false)
  const busy = useRef(false)
  const router = useRouter()
  const run = (q: number) => {
    if (busy.current) return
    busy.current = true
    setError(false)
    if (q === 0) setRemoving(true)
    start(async () => {
      const res = await updateLine(lineId, q)
      busy.current = false
      if (!res.ok) {
        setError(true)
        setRemoving(false)
      }
      router.refresh()
    })
  }
  return (
    <div className="qty">
      <label>
        <span className="sr-only">{labels.quantity}</span>
        <select className="select" value={quantity} aria-disabled={pending || undefined} onChange={(e) => run(Number(e.target.value))}>
          {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}</option>)}
        </select>
      </label>
      <button type="button" className="link-btn" aria-disabled={pending || undefined} onClick={() => run(0)}>
        {removing ? labels.removing : labels.remove}
      </button>
      {error && <span className="field-error" role="alert">{labels.error}</span>}
    </div>
  )
}
