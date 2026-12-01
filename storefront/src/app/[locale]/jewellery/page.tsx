import Link from "next/link"
import Image from "next/image"
import type { Metadata } from "next"
import type { Locale } from "@/lib/i18n"
import { getDictionary } from "@/lib/dictionary"
import { getCollections, getCollectionStories } from "@/lib/data/catalog"
import { pageMeta } from "@/lib/seo"

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  const t = await getDictionary(locale as Locale)
  return pageMeta(locale as Locale, "/jewellery", { title: t.nav.jewellery, description: t.meta.description })
}

export default async function JewelleryPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params
  const locale = raw as Locale
  const [t, collections, stories] = await Promise.all([getDictionary(locale), getCollections(locale), getCollectionStories(locale)])
  const story = new Map(stories.map((s) => [s.collection_handle, s]))
  const fam = (f: string) => collections.filter((c) => (c.metadata?.family ?? story.get(c.handle)?.family) === f)
  const Row = ({ list }: { list: typeof collections }) => (
    <ul className="collection-rows">
      {list.map((c, i) => {
        const s = story.get(c.handle)
        return (
          <li key={c.handle} data-flip={i % 2 === 1}>
            <Link href={`/${locale}/collections/${c.handle}`}>
              <div className="pic">{s?.banner_url && <Image src={s.banner_url} alt="" fill sizes="(min-width: 900px) 60vw, 100vw" />}</div>
              <div className="copy">
                <h3>{c.title}</h3>
                {s?.story && <p>{s.story}</p>}
                <span className="more-link">{t.home.see_all.replace("{name}", c.title)}</span>
              </div>
            </Link>
          </li>
        )
      })}
    </ul>
  )
  return (
    <div className="wrap">
      <header className="page-head"><h1>{t.nav.jewellery}</h1></header>
      <section className="family-block" aria-labelledby="rare-h">
        <div className="family-head"><h2 id="rare-h">Rare</h2><p>{t.home.rare_intro}</p></div>
        <Row list={fam("rare")} />
      </section>
      <section className="family-block" aria-labelledby="rich-h">
        <div className="family-head"><h2 id="rich-h">Rich</h2><p>{t.home.rich_intro}</p></div>
        <Row list={fam("rich")} />
      </section>
    </div>
  )
}
