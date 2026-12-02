"use client"

import { useEffect, useId, useMemo, useRef, useState } from "react"
import { DIALS, countryName, splitPhone } from "@/lib/dial-codes"
import "./phone-input.css"

export type PhoneLabels = { country: string; search: string; none: string }

/**
 * One phone field with a country code picker. The value it reports is the whole number ("+852 91234567"),
 * or an empty string while no digits are typed, so a required-field check still sees an empty phone.
 */
export function PhoneInput({ id, value, onChange, onBlur, locale, labels, invalid, describedBy, optionalEmpty }: {
  id: string; value: string; onChange: (v: string) => void; onBlur?: () => void; locale: string
  labels: PhoneLabels; invalid?: boolean; describedBy?: string; optionalEmpty?: boolean
}) {
  const start = useMemo(() => splitPhone(value), []) // eslint-disable-line react-hooks/exhaustive-deps
  const [iso, setIso] = useState(start.iso)
  const [national, setNational] = useState(start.national)
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState("")
  const [active, setActive] = useState(0)
  const root = useRef<HTMLDivElement>(null)
  const btn = useRef<HTMLButtonElement>(null)
  const search = useRef<HTMLInputElement>(null)
  const list = useId()
  const dial = DIALS.find((d) => d.iso === iso)!

  const rows = useMemo(() => {
    const all = DIALS.map((d) => ({ ...d, name: countryName(d.iso, locale), en: countryName(d.iso, "en").toLowerCase() }))
    all.sort((a, b) => (a.iso === "HK" ? -1 : b.iso === "HK" ? 1 : a.name.localeCompare(b.name, locale)))
    const needle = q.trim().toLowerCase().replace(/^\+/, "")
    return needle ? all.filter((r) => r.name.toLowerCase().includes(needle) || r.en.includes(needle) || r.code.startsWith(needle) || r.iso.toLowerCase() === needle) : all
  }, [q, locale])

  const emit = (nextIso: string, nat: string) => {
    const code = DIALS.find((d) => d.iso === nextIso)!.code
    const t = nat.trim()
    onChange(t ? `+${code} ${t}` : "")
  }
  const pick = (next: string) => {
    setIso(next); setOpen(false); setQ("")
    emit(next, national)
    btn.current?.focus()
  }

  useEffect(() => {
    if (!open) return
    search.current?.focus()
    const away = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false) }
    document.addEventListener("pointerdown", away)
    return () => document.removeEventListener("pointerdown", away)
  }, [open])
  useEffect(() => { setActive(0) }, [q, open])
  useEffect(() => {
    if (open) document.getElementById(`${list}-${active}`)?.scrollIntoView({ block: "nearest" })
  }, [active, open, list])

  const onSearchKey = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); setOpen(false); btn.current?.focus() }
    else if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(a + 1, rows.length - 1)) }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)) }
    else if (e.key === "Enter") { e.preventDefault(); if (rows[active]) pick(rows[active].iso) }
  }

  return (
    <div className="phone" ref={root}>
      <button
        ref={btn} type="button" className="phone-code select" aria-haspopup="listbox" aria-expanded={open} aria-controls={open ? list : undefined}
        aria-label={`${labels.country}: ${countryName(iso, locale)} +${dial.code}`}
        onClick={() => setOpen((o) => !o)}
      >
        <span className="tabular">+{dial.code}</span>
      </button>
      <input
        id={id} className="input phone-number" type="tel" inputMode="tel" autoComplete="tel-national"
        value={national} aria-invalid={invalid || undefined} aria-describedby={describedBy}
        onChange={(e) => { setNational(e.target.value); emit(iso, e.target.value) }}
        onBlur={() => { const t = national.trim(); setNational(t); emit(iso, t); onBlur?.() }}
      />
      {open && (
        <div className="phone-pop">
          <input
            ref={search} className="input" type="search" role="combobox" aria-expanded="true" aria-controls={list}
            aria-activedescendant={rows[active] ? `${list}-${active}` : undefined} aria-label={labels.search} placeholder={labels.search}
            autoComplete="off" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={onSearchKey}
          />
          <ul id={list} role="listbox" aria-label={labels.country}>
            {rows.map((r, i) => (
              <li
                key={r.iso} id={`${list}-${i}`} role="option" aria-selected={r.iso === iso} data-active={i === active || undefined}
                onPointerDown={(e) => e.preventDefault()} onClick={() => pick(r.iso)} onPointerMove={() => setActive(i)}
              >
                <span>{r.name}</span><span className="tabular">+{r.code}</span>
              </li>
            ))}
            {rows.length === 0 && <li className="phone-none" role="presentation">{labels.none}</li>}
          </ul>
        </div>
      )}
    </div>
  )
}
