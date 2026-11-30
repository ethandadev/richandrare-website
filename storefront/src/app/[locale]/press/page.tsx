import Image from "next/image"
import type { Metadata } from "next"
import type { Locale } from "@/lib/i18n"
import { getDictionary } from "@/lib/dictionary"
import { getPress } from "@/lib/data/content"

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  return { title: (await getDictionary(locale as Locale)).press.title }
}

export default async function PressPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params
  const locale = raw as Locale
  const [t, press] = await Promise.all([getDictionary(locale), getPress(locale)])
  const banner = `${process.env.MEDUSA_BACKEND_URL || "http://localhost:9000"}/static/site/press_portrait.webp`
  return (
    <>
      <div className="wrap">
        <header className="press-head">
          <div className="press-portrait">
            <Image src={banner} alt="Elsa Zhao, founder of Rich & Rare" fill priority sizes="(min-width: 900px) 40vw, 100vw" />
          </div>
          <div>
            <h1>{t.press.title}</h1>
            <p className="lede">{t.press.intro}</p>
          </div>
        </header>
        <ul className="press-list">
          {press.map((p) => (
            <li key={p.id}>
              <span className="pub">{p.publication}</span>
              <span className="what">{p.url ? <a href={p.url} target="_blank" rel="noopener noreferrer">{p.title}</a> : p.title}</span>
            </li>
          ))}
        </ul>
      </div>
    </>
  )
}
