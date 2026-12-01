"use client"

import { useRef, useState } from "react"
import Link from "next/link"
import { addToBag } from "@/lib/actions/cart"
import { useToast } from "./toast"

type Labels = { add: string; adding: string; added: string; view_bag: string; error: string; limit: string; size: string; choose_size: string }

export function AddToBag({ variants, locale, labels }: { variants: { id: string; label: string }[]; locale: string; labels: Labels }) {
  const [variant, setVariant] = useState(variants.length === 1 ? variants[0].id : "")
  const [state, setState] = useState<"idle" | "adding" | "added">("idle")
  const [error, setError] = useState<string | null>(null)
  const [inBag, setInBag] = useState(false)
  const running = useRef(false)
  const toast = useToast()

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (running.current) return
    if (!variant) {
      setError(labels.choose_size)
      return
    }
    running.current = true
    setError(null)
    setState("adding")
    // A dropped connection throws instead of returning; treat it as a failed add so the button recovers.
    const res = await addToBag(variant, locale).catch(() => ({ ok: false as const, error: "network" }))
    running.current = false
    if (res.ok) {
      setState("added")
      setInBag(true)
      toast({ text: labels.added, link: { href: `/${locale}/bag`, label: labels.view_bag } })
      setTimeout(() => setState("idle"), 2400)
    } else {
      setState("idle")
      setError(res.error === "limit" ? labels.limit : labels.error)
    }
  }

  return (
    <form onSubmit={submit} className="add-form" noValidate>
      {variants.length > 1 && (
        <div className="field">
          <label htmlFor="variant">{labels.size}</label>
          <select id="variant" className="select" value={variant} aria-invalid={!!error && !variant} onChange={(e) => { setVariant(e.target.value); setError(null) }}>
            <option value="">{labels.choose_size}</option>
            {variants.map((v) => <option key={v.id} value={v.id}>{v.label}</option>)}
          </select>
        </div>
      )}
      <button type="submit" className="btn btn--block" aria-disabled={state === "adding" || undefined} data-state={state}>
        <span className="btn-label">{state === "adding" ? labels.adding : state === "added" ? labels.added : labels.add}</span>
      </button>
      {error && <p className="field-error" role="alert">{error}</p>}
      {/* Right after the button, so keyboard users reach it at once; the message at the bottom of the screen is a reminder. */}
      {inBag && <Link className="more-link small add-form-bag" href={`/${locale}/bag`}>{labels.view_bag}</Link>}
    </form>
  )
}
