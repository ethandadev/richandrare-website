import Image from "next/image"
import type { Metadata } from "next"
import type { Locale } from "@/lib/i18n"
import { getDictionary } from "@/lib/dictionary"
import { getPress } from "@/lib/data/content"
import { pageMeta } from "@/lib/seo"

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  const t = await getDictionary(locale as Locale)
  return pageMeta(locale as Locale, "/press", { title: t.press.title, description: t.meta.description })
}

export default async function PressPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params
  const locale = raw as Locale
  const [t, press] = await Promise.all([getDictionary(locale), getPress(locale)])
  const banner = "/images/press_portrait.webp"
  return (
    <>
      <div className="wrap">
        <header className="press-head">
          <div className="press-portrait">
            <Image src={banner} alt={t.press.portrait_alt} fill preload sizes="(min-width: 900px) 40vw, 100vw" />
          </div>
          <div>
            <h1>{t.press.title}</h1>
            <p className="lede">{t.press.intro}</p>
          </div>
        </header>
        {/* Until press items have titles, the list shows the publications on their own, centred. */}
        <ul className={press.some((p) => p.title) ? "press-list" : "press-list press-list--names"}>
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
      </div>
    </>
  )
}
