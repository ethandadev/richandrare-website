"use client"

import { usePathname, useRouter, useSearchParams } from "next/navigation"

export function SortSelect({ label, value, options }: { label: string; value: string; options: { value: string; label: string }[] }) {
  const router = useRouter()
  const pathname = usePathname()
  const params = useSearchParams()
  return (
    <label className="sort">
      <span>{label}</span>
      <select
        className="select"
        value={value}
        onChange={(e) => {
          const p = new URLSearchParams(params.toString())
          if (e.target.value === "newest") p.delete("sort")
          else p.set("sort", e.target.value)
          p.delete("show")
          const s = p.toString()
          router.replace(`${pathname}${s ? `?${s}` : ""}`, { scroll: false })
        }}
      >
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </label>
  )
}
