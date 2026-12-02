import Link from "next/link"
import type { ReactNode } from "react"
import "./service-links.css"

export type ServiceLink = { href: string; label: string; icon: ReactNode; tabular?: boolean }

/** One line per way to reach the boutique or learn about delivery, each with its thin-line icon. */
export function ServiceLinks({ items, className }: { items: ServiceLink[]; className?: string }) {
  return (
    <ul className={`service-links${className ? ` ${className}` : ""}`}>
      {items.map((s) => {
        const inner = <>{s.icon}<span className={s.tabular ? "tabular" : undefined}>{s.label}</span></>
        return <li key={s.href}>{s.href.startsWith("tel:") ? <a href={s.href}>{inner}</a> : <Link href={s.href}>{inner}</Link>}</li>
      })}
    </ul>
  )
}
