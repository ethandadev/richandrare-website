"use client"

import { useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { updateLine } from "@/lib/actions/cart"

type Labels = { quantity: string; remove: string; removing: string; error: string }

export function BagLineControls({ lineId, quantity, labels }: { lineId: string; quantity: number; labels: Labels }) {
  const [pending, setPending] = useState(false)
  const [removing, setRemoving] = useState(false)
  const [error, setError] = useState(false)
  // Shows the chosen quantity at once instead of snapping back to the old one while the change saves.
  const [shown, setShown] = useState(quantity)
  const [synced, setSynced] = useState(quantity)
  if (synced !== quantity) { setSynced(quantity); setShown(quantity) }
  const busy = useRef(false)
  const router = useRouter()
  const run = (q: number) => {
    if (busy.current) return
    busy.current = true
    setError(false)
    if (q === 0) setRemoving(true)
    else setShown(q)
    setPending(true)
    void (async () => {
      // A dropped connection throws; keep the bag on screen and say the change was not saved.
      // Not in a transition: a rejected action there goes to the error page instead of this catch.
      const res = await updateLine(lineId, q).catch(() => ({ ok: false as const }))
      busy.current = false
      setPending(false)
      if (!res?.ok) {
        setError(true)
        setRemoving(false)
        setShown(quantity)
        return
      }
      router.refresh()
    })()
  }
  return (
    <div className="qty">
      <label>
        <span className="sr-only">{labels.quantity}</span>
        <select className="select" value={shown} aria-disabled={pending || undefined} onChange={(e) => run(Number(e.target.value))}>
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
