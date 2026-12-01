import Link from "next/link"
import { Suspense } from "react"
import type { Locale } from "@/lib/i18n"
import type { Dictionary } from "@/lib/dictionary"
import type { Page } from "@/lib/types"
import { fill } from "@/lib/format"
import { ThemeSwitch } from "./theme-switch"
import { LangSelect } from "./lang-select"
import "./site-footer.css"

type Props = { locale: Locale; t: Dictionary; pages: Pick<Page, "handle" | "title" | "footer_group">[]; settings: Record<string, string> }

export function SiteFooter({ locale, t, pages, settings }: Props) {
  const href = (p: string) => `/${locale}${p}`
  const group = (g: string) => pages.filter((p) => p.footer_group === g)
  const phone = settings.cs_phone
  const email = settings.cs_email
  const year = new Date().getFullYear()
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="footer-grid">
          <div className="footer-brand">
            <span className="logo" role="img" aria-label={t.meta.title} />
            {settings.tagline && <p className="footer-tagline">{settings.tagline}</p>}
            <ul>
              {phone && <li><a href={`tel:${phone.replace(/\s/g, "")}`} className="tabular">{phone}</a></li>}
              {email && <li><a href={`mailto:${email}`}>{email}</a></li>}
            </ul>
          </div>
          <div>
            <h2>{t.footer.service}</h2>
            <ul>
              <li><Link href={href("/client-service")}>{t.footer.contact}</Link></li>
              <li><Link href={href("/client-service#appointment")}>{t.footer.appointment}</Link></li>
              {group("service").map((p) => <li key={p.handle}><Link href={href(`/info/${p.handle}`)}>{p.title}</Link></li>)}
            </ul>
          </div>
          <div>
            <h2>{t.footer.house}</h2>
            <ul>
              {group("house").map((p) => <li key={p.handle}><Link href={href(`/info/${p.handle}`)}>{p.title}</Link></li>)}
              <li><Link href={href("/press")}>{t.footer.press}</Link></li>
              <li><Link href={href("/jewellery")}>{t.nav.all_collections}</Link></li>
            </ul>
          </div>
          <div>
            <h2>{t.footer.legal}</h2>
            <ul>
              {group("legal").map((p) => <li key={p.handle}><Link href={href(`/info/${p.handle}`)}>{p.title}</Link></li>)}
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          {/* One sentence per language, with its own punctuation: "seller" is the whole line, "rights" the line when no seller is set. */}
          <p>{settings.seller_name ? fill(t.footer.seller, { year, seller: settings.seller_name }) : fill(t.footer.rights, { year })}</p>
          <div className="footer-controls">
            <Suspense fallback={null}><LangSelect locale={locale} label={t.nav.language} /></Suspense>
            <ThemeSwitch labels={t.footer} />
          </div>
        </div>
      </div>
    </footer>
  )
}
