import Link from "next/link"
import type { ReactNode } from "react"
import type { Dictionary } from "@/lib/dictionary"
import type { Page } from "@/lib/types"
import { keepBrand } from "@/lib/format"
import { CalendarIcon, MessageIcon, PhoneIcon } from "./icons"
import "./info-shell.css"

type NavPage = Pick<Page, "handle" | "title" | "footer_group">

/** The pages beside this one, in the order the footer lists them, so the side menu and the footer agree. */
export function siblingLinks(group: string, pages: NavPage[], t: Dictionary, href: (p: string) => string) {
  const own = pages.filter((p) => p.footer_group === group).map((p) => ({ key: p.handle, href: href(`/info/${p.handle}`), label: p.title }))
  if (group === "service") return [{ key: "client-service", href: href("/client-service"), label: t.footer.contact }, ...own]
  if (group === "house") return [...own, { key: "press", href: href("/press"), label: t.footer.press }]
  return own
}

export function groupTitle(group: string, t: Dictionary) {
  return group === "service" ? t.footer.service : group === "house" ? t.footer.house : group === "legal" ? t.footer.legal : null
}

/**
 * The frame of the client service, house and legal pages: a title band, the pages beside this one in a side menu
 * (a scrolling row on phones), the text, and a closing band with the ways to reach the boutique.
 */
export function InfoShell({ t, title, group, current, links, settings, href, children, wide }: {
  t: Dictionary
  title: string
  group: string | null
  current: string
  links: { key: string; href: string; label: string }[]
  settings: Record<string, string>
  href: (p: string) => string
  children: ReactNode
  wide?: boolean
}) {
  const phone = settings.cs_phone
  const email = settings.cs_email
  return (
    <div className="info">
      <header className="info-head">
        <div className="wrap">
          {group && <p className="info-kicker">{group}</p>}
          <h1>{keepBrand(title)}</h1>
        </div>
      </header>
      <div className={`wrap info-body${links.length > 1 ? "" : " info-body--solo"}`}>
        {links.length > 1 && (
          <nav className="info-nav" aria-label={group ?? title}>
            <ul className="fade-edges-x">
              {links.map((l) => (
                <li key={l.key}>
                  <Link href={l.href} aria-current={l.key === current ? "page" : undefined}>{l.label}</Link>
                </li>
              ))}
            </ul>
          </nav>
        )}
        <div className={wide ? "info-main info-main--wide" : "info-main"}>{children}</div>
      </div>
      <section className="info-help" aria-labelledby="info-help-title">
        <div className="wrap">
          <h2 id="info-help-title">{t.info.help_title}</h2>
          <ul>
            {phone && <li><a href={`tel:${phone.replace(/[^\d+]/g, "")}`}><PhoneIcon /><span className="tabular">{phone}</span></a></li>}
            {email && <li><a href={`mailto:${email}`}><MessageIcon /><span>{email}</span></a></li>}
            <li><Link href={href("/client-service#appointment")}><CalendarIcon /><span>{t.footer.appointment}</span></Link></li>
          </ul>
        </div>
      </section>
    </div>
  )
}
