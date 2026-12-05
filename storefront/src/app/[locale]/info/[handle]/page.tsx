import { notFound } from "next/navigation"
import type { Metadata } from "next"
import type { Locale } from "@/lib/i18n"
import { getDictionary } from "@/lib/dictionary"
import { getFooterPages, getPage, getSettings } from "@/lib/data/content"
import { renderMarkdown, shapePage } from "@/lib/markdown"
import { pageMeta } from "@/lib/seo"
import { InfoShell, groupTitle, siblingLinks } from "@/components/info-shell"
import { AboutPage } from "./about"

type Params = { params: Promise<{ locale: string; handle: string }> }

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale, handle } = await params
  const page = await getPage(handle, locale as Locale)
  return page ? pageMeta(locale as Locale, `/info/${handle}`, { title: page.title, description: page.seo_description?.trim() || firstSentences(page.body) }) : {}
}

/** Fallback meta description: the first prose lines of the page body, markdown stripped, about 155 characters. */
function firstSentences(body: string): string {
  const plain = body
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l && !/^(#|\||[-*>]\s|\d+\.\s|---)/.test(l))
    .join(" ")
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[*_`]/g, "")
    .replace(/\s+/g, " ")
    .trim()
  if (plain.length <= 155) return plain
  const cut = plain.slice(0, 160)
  const stop = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("。"))
  if (stop > 60) return cut.slice(0, stop + 1)
  const space = cut.lastIndexOf(" ")
  let words = (space > 60 ? cut.slice(0, space) : cut).split(" ")
  // Never end on a dangling word or half of the "Rich & Rare" name.
  while (words.length > 8 && /^(&|and|or|the|of|a|an|to|as|in|at|by|for|with|trading|Rich)$/i.test(words[words.length - 1])) words = words.slice(0, -1)
  return words.join(" ").replace(/[,;:\s]+$/, "") + "…"
}

export default async function InfoPage({ params }: Params) {
  const { locale: raw, handle } = await params
  const locale = raw as Locale
  if (!/^[a-z0-9-]{1,60}$/.test(handle)) notFound()
  const [t, page, pages, settings] = await Promise.all([
    getDictionary(locale),
    getPage(handle, locale),
    getFooterPages(locale).catch(() => []),
    getSettings(locale).catch(() => ({} as Record<string, string>)),
  ])
  if (!page) notFound()
  const href = (p: string) => `/${locale}${p}`
  const shaped = shapePage(renderMarkdown(page.body))

  if (handle === "about") return <AboutPage locale={locale} t={t} page={page} shaped={shaped} />

  return (
    <InfoShell
      t={t}
      title={page.title}
      group={groupTitle(page.footer_group, t)}
      current={handle}
      links={siblingLinks(page.footer_group, pages, t, href)}
      settings={settings}
      href={href}
    >
      <article className="info-text">
        {shaped.note && <p className="info-note" dangerouslySetInnerHTML={{ __html: shaped.note }} />}
        {shaped.intro && <div className={shaped.sections.length ? "info-lead" : undefined} dangerouslySetInnerHTML={{ __html: shaped.intro }} />}
        {shaped.questions ? (
          // A page of questions: each one opens on its own, the first is open.
          <div className="qa-list">
            {shaped.sections.map((s, i) => (
              <details key={s.id} id={s.id} className="qa" open={i === 0}>
                <summary><h2>{s.heading}</h2><span className="qa-icon" aria-hidden /></summary>
                <div className="qa-answer" dangerouslySetInnerHTML={{ __html: s.html }} />
              </details>
            ))}
          </div>
        ) : (
          shaped.sections.map((s) => (
            <section key={s.id} className="info-section" aria-labelledby={s.id}>
              <h2 id={s.id}>{s.heading}</h2>
              <div dangerouslySetInnerHTML={{ __html: s.html }} />
            </section>
          ))
        )}
      </article>
    </InfoShell>
  )
}
