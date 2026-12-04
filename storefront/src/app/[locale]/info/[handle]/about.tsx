import Link from "next/link"
import Image from "next/image"
import type { Locale } from "@/lib/i18n"
import type { Dictionary } from "@/lib/dictionary"
import type { Page } from "@/lib/types"
import type { ShapedPage } from "@/lib/markdown"
import { getBoutiques, getPress, getSettings } from "@/lib/data/content"
import { getListedCollections, getCollectionStories } from "@/lib/data/catalog"
import "@/components/info-shell.css"
import { keepBrand } from "@/lib/format"
import "./about.css"

/**
 * The house page. The words are the page staff edit under Website > Pages; the pictures are the brand's own,
 * taken from what staff already keep up to date elsewhere: the workshop photograph, the founder's portrait,
 * each collection's banner, the boutiques and the press list. Nothing here is written only for this page.
 */
export async function AboutPage({ locale, t, page, shaped }: { locale: Locale; t: Dictionary; page: Page; shaped: ShapedPage }) {
  const [settings, stories, collections, boutiques, press] = await Promise.all([
    getSettings(locale).catch(() => ({} as Record<string, string>)),
    getCollectionStories(locale).catch(() => []),
    getListedCollections(locale).catch(() => []),
    getBoutiques(locale).catch(() => []),
    getPress(locale).catch(() => []),
  ])
  const href = (p: string) => `/${locale}${p}`
  const titleOf = new Map(collections.map((c) => [c.handle, c.title]))
  const families = (["rare", "rich"] as const).map((f) => {
    const list = stories.filter((s) => s.family === f && titleOf.has(s.collection_handle)).sort((a, b) => a.rank - b.rank)
    // A picture staff have confirmed comes first; a seeded one still beats an empty frame.
    const pic = (list.find((s) => s.banner_url && !s.is_placeholder) ?? list.find((s) => s.banner_url))?.banner_url
    return { id: f, label: f === "rare" ? t.nav.rare_family : t.nav.rich_family, list, pic }
  }).filter((f) => f.list.length)
  const [story, ...more] = shaped.sections

  return (
    <article className="about">
      <header className="about-hero">
        <Image src="/images/craft.webp" alt="" fill priority sizes="100vw" />
        <div className="about-hero-copy">
          <h1>{keepBrand(page.title)}</h1>
          {settings.tagline && <p>{settings.tagline}</p>}
        </div>
      </header>

      {shaped.intro && (
        <div className="wrap about-intro">
          <div className="info-text" dangerouslySetInnerHTML={{ __html: shaped.intro }} />
        </div>
      )}

      {story && (
        <section className="wrap about-founder" aria-labelledby={story.id}>
          <figure className="about-portrait">
            <div className="about-portrait-pic">
              <Image src="/images/press_portrait.webp" alt={t.press.portrait_alt} fill sizes="(min-width: 900px) 34vw, 90vw" />
            </div>
            <figcaption>{t.press.portrait_alt}</figcaption>
          </figure>
          <div className="info-text about-story">
            <h2 id={story.id}>{story.heading}</h2>
            <div dangerouslySetInnerHTML={{ __html: story.html }} />
          </div>
        </section>
      )}

      {families.length > 0 && (
        <section className="about-families" aria-labelledby="about-families-h">
          <h2 id="about-families-h" className="about-title">{t.home.collections_title}</h2>
          <div className="about-family-row">
            {families.map((f) => (
              <div key={f.id} className="about-family">
                <Link className="about-family-pic" href={href(`/collections/${f.list[0].collection_handle}`)} tabIndex={-1} aria-hidden>
                  {f.pic && <Image src={f.pic} alt="" fill sizes="(min-width: 800px) 50vw, 100vw" />}
                </Link>
                <h3>{f.label}</h3>
                <ul>
                  {f.list.map((s) => (
                    <li key={s.collection_handle}><Link href={href(`/collections/${s.collection_handle}`)}>{titleOf.get(s.collection_handle)}</Link></li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      )}

      {more.length > 0 && (
        <div className="wrap about-more info-text">
          {more.map((s) => (
            <section key={s.id} className="info-section" aria-labelledby={s.id}>
              <h2 id={s.id}>{s.heading}</h2>
              <div dangerouslySetInnerHTML={{ __html: s.html }} />
            </section>
          ))}
        </div>
      )}

      {boutiques.length > 0 && (
        <section className="about-boutiques" aria-labelledby="about-boutiques-h">
          <div className="wrap">
            <h2 id="about-boutiques-h" className="about-title">{t.home.boutiques_title}</h2>
            <ul>
              {boutiques.map((b) => (
                <li key={b.id}>
                  <h3>{b.name}</h3>
                  <p className="about-addr">{b.address}</p>
                  {b.hours && <p className="muted"><span className="sr-only">{t.service.hours}: </span>{b.hours}</p>}
                  <Link className="more-link" href={href(`/client-service#${b.handle}`)}>{t.service.map}</Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {press.length > 0 && (
        <section className="wrap about-press" aria-labelledby="about-press-h">
          <h2 id="about-press-h" className="about-title">{t.about.press_title}</h2>
          <ul>{press.slice(0, 8).map((p) => <li key={p.id}>{p.publication}</li>)}</ul>
          <Link className="more-link" href={href("/press")}>{t.about.press_link}</Link>
        </section>
      )}
    </article>
  )
}
