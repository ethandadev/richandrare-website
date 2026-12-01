"use client"

import { useEffect, useState, useTransition } from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { setNavPending } from "./nav-pending"

export function SortSelect({ label, value, options }: { label: string; value: string; options: { value: string; label: string }[] }) {
  const router = useRouter()
  const pathname = usePathname()
  const params = useSearchParams()
  const [pending, start] = useTransition()
  // Keeps the chosen order showing while the list loads, instead of snapping back to the old one.
  const [chosen, setChosen] = useState(value)
  const [shownFor, setShownFor] = useState(value)
  if (shownFor !== value) { setShownFor(value); setChosen(value) }
  useEffect(() => { if (!pending) setNavPending(false) }, [pending])
  return (
    <label className="sort">
      <span>{label}</span>
      <select
        className="select"
        value={chosen}
        onChange={(e) => {
          const next = e.target.value
          setChosen(next)
          const p = new URLSearchParams(params.toString())
          if (next === "newest") p.delete("sort")
          else p.set("sort", next)
          p.delete("show")
          const s = p.toString()
          setNavPending(true)
          start(() => router.replace(`${pathname}${s ? `?${s}` : ""}`, { scroll: false }))
        }}
      >
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </label>
  )
}
