"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import Link from "next/link"
import { addToBag } from "@/lib/actions/cart"
import { useToast } from "./toast"
import { RING_SIZES, RING_UNSURE } from "@/lib/ring-sizes"

type Labels = { add: string; adding: string; added: string; view_bag: string; error: string; limit: string; size: string; choose_size: string; ring_size: string; choose_ring_size: string; ring_size_unsure: string }
type Sticky = { title: string; price: string }

/**
 * The size menu (when a piece comes in sizes) and the add button, with `aside` (the wish-list heart)
 * beside the button. With `sticky`, phones get a bar at the bottom of the screen with the name, price
 * and the same button once the main button has scrolled out of view.
 */
export function AddToBag({ variants, locale, labels, aside, sticky, askRingSize }: { variants: { id: string; label: string }[]; locale: string; labels: Labels; aside?: ReactNode; sticky?: Sticky; askRingSize?: boolean }) {
  const [variant, setVariant] = useState(variants.length === 1 ? variants[0].id : "")
  const [ringSize, setRingSize] = useState("")
  const ringSelect = useRef<HTMLSelectElement>(null)
  const [state, setState] = useState<"idle" | "adding" | "added">("idle")
  const [error, setError] = useState<string | null>(null)
  const [inBag, setInBag] = useState(false)
  const [barOn, setBarOn] = useState(false)
  const running = useRef(false)
  const form = useRef<HTMLFormElement>(null)
  const select = useRef<HTMLSelectElement>(null)
  const toast = useToast()

  useEffect(() => {
    const el = form.current
    if (!sticky || !el || typeof IntersectionObserver === "undefined") return
    // Shown only while the form is above the screen, scrolled past; never while it is still below.
    const io = new IntersectionObserver(([e]) => setBarOn(!e.isIntersecting && e.boundingClientRect.top < 0))
    io.observe(el)
    return () => io.disconnect()
  }, [sticky])

  const submit = async (e?: React.FormEvent) => {
    e?.preventDefault()
    if (running.current) return
    if (!variant) {
      setError(labels.choose_size)
      // From the bottom bar the menu is off screen: bring it back and put the focus on it.
      select.current?.scrollIntoView({ block: "center" })
      select.current?.focus({ preventScroll: true })
      return
    }
    if (askRingSize && !ringSize) {
      setError(labels.choose_ring_size)
      ringSelect.current?.scrollIntoView({ block: "center" })
      ringSelect.current?.focus({ preventScroll: true })
      return
    }
    running.current = true
    setError(null)
    setState("adding")
    // A dropped connection throws instead of returning; treat it as a failed add so the button recovers.
    const res = await addToBag(variant, locale, askRingSize ? ringSize : undefined).catch(() => ({ ok: false as const, error: "network" }))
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

  const label = state === "adding" ? labels.adding : state === "added" ? labels.added : labels.add

  return (
    <>
      <form ref={form} onSubmit={submit} className="add-form" noValidate>
        {variants.length > 1 && (
          <div className="field">
            <label htmlFor="variant">{labels.size}</label>
            <select ref={select} id="variant" className="select" value={variant} aria-invalid={!!error && !variant} onChange={(e) => { setVariant(e.target.value); setError(null) }}>
              <option value="">{labels.choose_size}</option>
              {variants.map((v) => <option key={v.id} value={v.id}>{v.label}</option>)}
            </select>
          </div>
        )}
        {askRingSize && (
          <div className="field">
            <label htmlFor="ring-size">{labels.ring_size}</label>
            <select ref={ringSelect} id="ring-size" className="select" value={ringSize} aria-invalid={!!error && !ringSize} onChange={(e) => { setRingSize(e.target.value); setError(null) }}>
              <option value="">{labels.choose_ring_size}</option>
              {RING_SIZES.map((r) => <option key={r.hk} value={String(r.hk)}>{`HK ${r.hk} · EU ${r.eu} · US ${r.us}`}</option>)}
              <option value={RING_UNSURE}>{labels.ring_size_unsure}</option>
            </select>
          </div>
        )}
        <div className="add-row">
          <button type="submit" className="btn btn--block" aria-disabled={state === "adding" || undefined} data-state={state}>
            <span className="btn-label">{label}</span>
          </button>
          {aside}
        </div>
        {error && <p className="field-error" role="alert">{error}</p>}
        {/* Right after the button, so keyboard users reach it at once; the message at the bottom of the screen is a reminder. */}
        {inBag && <Link className="more-link small add-form-bag" href={`/${locale}/bag`}>{labels.view_bag}</Link>}
      </form>
      {sticky && (
        // Kept out of the reading order: it repeats the form above, which keyboard and screen reader users already passed.
        <div className="sticky-buy" data-on={barOn || undefined} aria-hidden={!barOn} inert={!barOn}>
          <div className="sticky-buy-text">
            <span className="sticky-buy-title">{sticky.title}</span>
            <span className="price">{sticky.price}</span>
          </div>
          <button type="button" className="btn" aria-disabled={state === "adding" || undefined} data-state={state} onClick={() => void submit()} tabIndex={-1}>
            <span className="btn-label">{label}</span>
          </button>
        </div>
      )}
    </>
  )
}
