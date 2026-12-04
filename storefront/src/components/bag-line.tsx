"use client"

import { useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { restoreLine, updateLine } from "@/lib/actions/cart"
import { useToast } from "./toast"

type Labels = {
  quantity: string; remove: string; removing: string; error: string
  removed: string; undo: string; updated: string; restore_error: string
}

const fill = (s: string, name: string) => s.replace("{name}", name)

/** Where focus goes when a line leaves: the next line, else the one before, else the bag heading. */
function focusAfterRemoving(from: HTMLElement | null) {
  const line = from?.closest("li")
  const near = (line?.nextElementSibling ?? line?.previousElementSibling) as HTMLElement | null
  const target = near?.querySelector<HTMLElement>("select") ?? null
  if (target) target.focus()
  else sessionStorage.setItem("rr-bag-refocus", "1")
}

export function BagLineControls({ lineId, variantId, ringSize, quantity, name, locale, labels }: {
  lineId: string; variantId: string; ringSize?: string; quantity: number; name: string; locale: string; labels: Labels
}) {
  const [pending, setPending] = useState(false)
  const [removing, setRemoving] = useState(false)
  const [error, setError] = useState(false)
  const [status, setStatus] = useState("")
  // Shows the chosen quantity at once instead of snapping back to the old one while the change saves.
  const [shown, setShown] = useState(quantity)
  const [synced, setSynced] = useState(quantity)
  if (synced !== quantity) { setSynced(quantity); setShown(quantity) }
  const busy = useRef(false)
  const removeBtn = useRef<HTMLButtonElement>(null)
  const router = useRouter()
  const toast = useToast()
  const run = (q: number) => {
    if (busy.current) return
    busy.current = true
    setError(false)
    setStatus("")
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
      if (q === 0) {
        focusAfterRemoving(removeBtn.current)
        toast({
          text: fill(labels.removed, name),
          action: {
            label: labels.undo,
            run: () => {
              void restoreLine(variantId, quantity, locale, ringSize)
                .catch(() => ({ ok: false as const }))
                .then((r) => (r.ok ? router.refresh() : toast({ text: labels.restore_error })))
            },
          },
        })
      } else {
        setStatus(labels.updated)
      }
      router.refresh()
    })()
  }
  return (
    <div className="qty">
      <label className="qty-select">
        <span className="sr-only">{labels.quantity}, {name}</span>
        <select className="select" value={shown} aria-disabled={pending || undefined} onChange={(e) => run(Number(e.target.value))}>
          {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}</option>)}
        </select>
      </label>
      <button ref={removeBtn} type="button" className="link-btn" aria-disabled={pending || undefined} onClick={() => run(0)}>
        {removing ? labels.removing : labels.remove}<span className="sr-only"> {name}</span>
      </button>
      {error && <span className="field-error" role="alert">{labels.error}</span>}
      <span className="sr-only" role="status">{status}</span>
    </div>
  )
}

/** In the empty bag: after the last piece is removed, focus lands on the heading instead of the page top. */
export function BagHeading({ children }: { children: React.ReactNode }) {
  return (
    <h1
      tabIndex={-1}
      ref={(el) => {
        if (el && sessionStorage.getItem("rr-bag-refocus")) {
          sessionStorage.removeItem("rr-bag-refocus")
          el.focus()
        }
      }}
    >
      {children}
    </h1>
  )
}
