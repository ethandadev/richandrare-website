import Link from "next/link"
import { Suspense } from "react"
import type { Locale } from "@/lib/i18n"
import type { Dictionary } from "@/lib/dictionary"
import type { Page } from "@/lib/types"
import { fill } from "@/lib/format"
import { ThemeSwitch } from "./theme-switch"
import { FooterGroup } from "./footer-group"
import { LangSelect } from "./lang-select"
import { FacebookIcon, InstagramIcon, TaobaoIcon, XiaohongshuIcon, YoutubeIcon } from "./icons"
import { GiftsBand } from "./gifts-band"
import "./site-footer.css"

type Props = { locale: Locale; t: Dictionary; pages: Pick<Page, "handle" | "title" | "footer_group">[]; settings: Record<string, string> }

export function SiteFooter({ locale, t, pages, settings }: Props) {
  const href = (p: string) => `/${locale}${p}`
  const group = (g: string) => pages.filter((p) => p.footer_group === g)
  const phone = settings.cs_phone
  const email = settings.cs_email
  const year = new Date().getFullYear()
  // Staff set the addresses under Website > Texts and contacts; an empty one hides its icon. Only web addresses are linked.
  const web = (v?: string) => (v && /^https?:\/\/[^\s]+$/i.test(v.trim()) ? v.trim() : null)
  const socials = [
    { name: "Xiaohongshu", href: web(settings.xiaohongshu), icon: <XiaohongshuIcon /> },
    { name: "Instagram", href: web(settings.instagram), icon: <InstagramIcon /> },
    { name: "Taobao", href: web(settings.taobao), icon: <TaobaoIcon /> },
    { name: "YouTube", href: web(settings.youtube), icon: <YoutubeIcon /> },
    { name: "Facebook", href: web(settings.facebook), icon: <FacebookIcon /> },
  ].filter((x): x is { name: string; href: string; icon: React.JSX.Element } => !!x.href)
  const stripOn = !/^(off|no|false|0)$/i.test((settings.footer_strip ?? "on").trim()) && !!settings.footer_strip_video && !!settings.footer_strip_image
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
            {socials.length > 0 && (
              <div className="footer-social">
                <h2 id="follow-title">{t.footer.follow}</h2>
                <ul aria-labelledby="follow-title">
                  {socials.map((x) => (
                    <li key={x.name}><a className="social-link" href={x.href} target="_blank" rel="noopener noreferrer" aria-label={`${x.name}, ${t.footer.new_tab}`}>{x.icon}</a></li>
                  ))}
                </ul>
              </div>
            )}
          </div>
          <FooterGroup id="footer-service" title={t.footer.service}>
            <ul>
              <li><Link href={href("/client-service")}>{t.footer.contact}</Link></li>
              <li><Link href={href("/client-service#appointment")}>{t.footer.appointment}</Link></li>
              {group("service").map((p) => <li key={p.handle}><Link href={href(`/info/${p.handle}`)}>{p.title}</Link></li>)}
            </ul>
          </FooterGroup>
          <FooterGroup id="footer-house" title={t.footer.house}>
            <ul>
              {group("house").map((p) => <li key={p.handle}><Link href={href(`/info/${p.handle}`)}>{p.title}</Link></li>)}
              <li><Link href={href("/press")}>{t.footer.press}</Link></li>
              <li><Link href={href("/jewellery")}>{t.nav.all_collections}</Link></li>
            </ul>
          </FooterGroup>
          <FooterGroup id="footer-legal" title={t.footer.legal}>
            <ul>
              {group("legal").map((p) => <li key={p.handle}><Link href={href(`/info/${p.handle}`)}>{p.title}</Link></li>)}
            </ul>
          </FooterGroup>
        </div>
        <div className="footer-bottom">
          {/* One sentence per language, with its own punctuation: "seller" is the whole line, "rights" the line when no seller is set. */}
          <p>
            {settings.seller_name ? fill(t.footer.seller, { year, seller: settings.seller_name }) : fill(t.footer.rights, { year })}
            {settings.business_registration_no?.trim() && <> {fill(t.footer.br_no, { number: settings.business_registration_no.trim() })}</>}
          </p>
          <div className="footer-controls">
            <Suspense fallback={null}><LangSelect locale={locale} label={t.nav.language} /></Suspense>
            <ThemeSwitch labels={t.footer} />
          </div>
        </div>
      </div>
      {stripOn && (
        <GiftsBand className="footer-strip" width={1920} height={240} video={settings.footer_strip_video} videoMobile={settings.footer_strip_video_mobile || undefined} image={settings.footer_strip_image} imageMobile={settings.footer_strip_image_mobile || undefined} />
      )}
    </footer>
  )
}
