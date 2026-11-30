import Link from "next/link"
import Image from "next/image"
import type { Metadata } from "next"
import { isLocale, type Locale } from "@/lib/i18n"
import { getDictionary } from "@/lib/dictionary"
import { getCollections, listProducts } from "@/lib/data/catalog"
import { getHomeContent } from "@/lib/data/content"
import { getWishlistIds } from "@/lib/data/customer"
import { ProductCard } from "@/components/product-card"
import { PinIcon } from "@/components/icons"
import type { Product } from "@/lib/types"

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  const t = await getDictionary(isLocale(locale) ? locale : "en")
  return { title: { absolute: t.meta.title } }
}

/** Staff can mark pieces as featured; until they do, the first piece of each collection is shown. */
function pickSelected(products: Product[], order: string[]): Product[] {
  const featured = products.filter((p) => p.metadata?.featured === true)
  if (featured.length >= 4) return featured.slice(0, 8)
  const out: Product[] = []
  for (const handle of order) {
    const p = products.find((x) => x.collection?.handle === handle && x.thumbnail)
    if (p) out.push(p)
  }
  return out.slice(0, 8)
}

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params
  const locale = raw as Locale
  const [t, home, collections, products, wish] = await Promise.all([
    getDictionary(locale),
    getHomeContent(locale),
    getCollections(locale),
    listProducts(locale, {}),
    getWishlistIds(),
  ])
  const hero = home.hero_slides[0]
  const href = (p: string) => `/${locale}${p}`
  const titleOf = new Map(collections.map((c) => [c.handle, c.title]))
  const rare = home.collection_stories.filter((s) => s.family === "rare")
  const rich = home.collection_stories.filter((s) => s.family === "rich")
  const selected = pickSelected(products, collections.map((c) => c.handle))
  const wished = new Set(wish)

  return (
    <>
      {hero && (
        <section className="hero" data-tone={hero.tone} aria-label={hero.title}>
          <picture>
            {hero.mobile_image_url && <source media="(max-width: 719px)" srcSet={hero.mobile_image_url} />}
            <img src={hero.image_url} alt={hero.alt} width={2400} height={1600} fetchPriority="high" />
          </picture>
          <div className="hero-copy">
            <div className="wrap">
              <h1>{hero.title}</h1>
              {hero.text && <p>{hero.text}</p>}
              {hero.button_label && hero.link && (
                <Link className="btn" href={href(hero.link)}>{hero.button_label}</Link>
              )}
            </div>
          </div>
          {hero.is_placeholder && <span className="placeholder-flag">{t.common.placeholder_photo}</span>}
        </section>
      )}

      <section className="section wrap" aria-labelledby="families-title">
        <h2 id="families-title" className="sr-only">{t.home.families_title}</h2>
        <div className="family family--rare">
          <div className="family-head">
            <h3>Rare</h3>
            <p>{t.home.rare_intro}</p>
          </div>
          <ul>
            {rare.map((s) => (
              <li key={s.id}>
                <Link href={href(`/collections/${s.collection_handle}`)}>
                  <div className="thumb">
                    {s.thumbnail_url && <Image src={s.thumbnail_url} alt="" fill sizes="(min-width: 720px) 33vw, 100vw" />}
                  </div>
                  <span className="name">{titleOf.get(s.collection_handle) ?? s.collection_handle}</span>
                  <span className="story">{s.story}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="amp-rule" aria-hidden><span /></div>
        <div className="family family--rich">
          <div className="family-head">
            <h3>Rich</h3>
            <p>{t.home.rich_intro}</p>
          </div>
          <ul>
            {rich.map((s) => (
              <li key={s.id}>
                <Link href={href(`/collections/${s.collection_handle}`)}>
                  <div className="thumb">
                    {s.thumbnail_url && <Image src={s.thumbnail_url} alt="" fill sizes="(min-width: 1000px) 20vw, (min-width: 720px) 33vw, 50vw" />}
                  </div>
                  <span className="name">{titleOf.get(s.collection_handle) ?? s.collection_handle}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {selected.length > 0 && (
        <section className="section wrap" aria-labelledby="selected-title">
          <div className="section-head">
            <h2 id="selected-title">{t.home.selected}</h2>
            <Link href={href("/jewellery")}>{t.nav.all_collections}</Link>
          </div>
          <ul className="scroll-row fade-edges">
            {selected.map((p) => (
              <ProductCard key={p.id} product={p} locale={locale} t={t} wished={wished.has(p.id)} sizes="(min-width: 1200px) 25vw, (min-width: 720px) 30vw, 64vw" />
            ))}
          </ul>
        </section>
      )}

      <section className="section craft-band" aria-labelledby="craft-title">
        <div className="wrap craft">
          <div className="pic">
            <Image src={`${process.env.MEDUSA_BACKEND_URL || "http://localhost:9000"}/static/site/craft.webp`} alt="" fill sizes="(min-width: 900px) 55vw, 100vw" />
          </div>
          <div>
            <h2 id="craft-title">{t.home.craft_title}</h2>
            <p>{t.home.craft_text}</p>
            <Link href={href("/info/about")}>{t.home.craft_link}</Link>
          </div>
        </div>
      </section>

      <section className="section wrap" aria-labelledby="boutiques-title">
        <div className="section-head">
          <h2 id="boutiques-title">{t.home.boutiques_title}</h2>
          <Link href={href("/client-service#appointment")}>{t.home.service_appointment}</Link>
        </div>
        <div className="boutiques">
          {home.boutiques.map((b) => (
            <div className="boutique" key={b.id}>
              <h3>{b.name}</h3>
              <dl>
                <dt className="sr-only">Address</dt>
                <dd className="addr">{b.address}</dd>
                <dt>{t.service.hours}</dt>
                <dd>{b.hours}</dd>
                {(b.phone || b.contact_phone) && (
                  <>
                    <dt>{t.service.phone}</dt>
                    <dd className="tabular">
                      <a href={`tel:${(b.phone || b.contact_phone)!.replace(/\s/g, "")}`}>{b.phone || b.contact_phone}</a>
                      {b.contact_name && !b.phone && <span className="muted">, {b.contact_name}</span>}
                    </dd>
                  </>
                )}
              </dl>
              {b.map_url && (
                <a className="with-icon" href={b.map_url} target="_blank" rel="noopener noreferrer"><PinIcon />{t.service.map}</a>
              )}
            </div>
          ))}
        </div>
      </section>

      {home.press.length > 0 && (
        <section className="section wrap press-band" aria-labelledby="press-title">
          <div className="section-head">
            <h2 id="press-title">{t.home.press_title}</h2>
            <Link href={href("/press")}>{t.home.press_link}</Link>
          </div>
          <ul className="press-line">
            {home.press.slice(0, 12).map((p) => <li key={p.id}>{p.publication}</li>)}
          </ul>
        </section>
      )}

      <nav className="service-strip" aria-label={t.nav.client_service}>
        <ul className="wrap">
          <li><Link href={href("/info/delivery")}>{t.home.service_delivery}</Link></li>
          <li><Link href={href("/client-service#appointment")}>{t.home.service_appointment}</Link></li>
          <li><Link href={href("/info/returns")}>{t.home.service_returns}</Link></li>
          <li><Link href={href("/info/care")}>{t.home.service_care}</Link></li>
        </ul>
      </nav>
    </>
  )
}
