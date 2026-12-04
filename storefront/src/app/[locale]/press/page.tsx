import Image from "next/image"
import type { Metadata } from "next"
import type { Locale } from "@/lib/i18n"
import { getDictionary } from "@/lib/dictionary"
import { getPress, getSettings } from "@/lib/data/content"
import { pageMeta } from "@/lib/seo"
import "@/components/info-shell.css"
import "./press.css"

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  const t = await getDictionary(locale as Locale)
  return pageMeta(locale as Locale, "/press", { title: t.press.title, description: t.meta.description })
}

export default async function PressPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params
  const locale = raw as Locale
  const [t, press, settings] = await Promise.all([getDictionary(locale), getPress(locale), getSettings(locale).catch(() => ({} as Record<string, string>))])
  const email = settings.cs_email || "cs@richandrare.com"
  const banner = "/images/press_portrait.webp"
  const mail = t.press.enquiries.split("{email}")
  const hasTitles = press.some((p) => p.title)
  return (
    <div className="info press">
      <header className="info-head">
        <div className="wrap">
          <p className="info-kicker">{t.footer.house}</p>
          <h1>{t.press.title}</h1>
        </div>
      </header>
      <div className="wrap press-body">
        <figure className="press-portrait">
          <div className="press-portrait-pic">
            <Image src={banner} alt={t.press.portrait_alt} fill preload sizes="(min-width: 900px) 34vw, 90vw" />
          </div>
          <figcaption>{t.press.portrait_alt}</figcaption>
        </figure>
        <div className="press-main">
          {press.length ? <p className="press-intro">{t.press.intro}</p> : (
            <p className="press-intro">{t.press.empty}</p>
          )}
          {press.length > 0 && (
            <ul className={hasTitles ? "press-list press-list--titles" : "press-list"}>
              {press.map((p) => {
                const link = (text: string) => <a href={p.url!} target="_blank" rel="noopener noreferrer">{text}</a>
                return (
                  <li key={p.id}>
                    <span className="pub">{p.url && !p.title ? link(p.publication) : p.publication}</span>
                    {p.title && <span className="what">{p.url ? link(p.title) : p.title}</span>}
                  </li>
                )
              })}
            </ul>
          )}
          <p className="press-contact">{mail[0]}<a href={`mailto:${email}`}>{email}</a>{mail[1]}</p>
        </div>
      </div>
    </div>
  )
}
