import Link from "next/link"
import { BoutiqueMap } from "@/components/boutique-map"
import Image, { getImageProps } from "next/image"
import type { Metadata } from "next"
import { isLocale, type Locale } from "@/lib/i18n"
import { getDictionary } from "@/lib/dictionary"
import { fill } from "@/lib/format"
import { getCategories, getListedCollections, listProducts } from "@/lib/data/catalog"
import { getHomeContent, getSettings } from "@/lib/data/content"
import { getWishlistIds } from "@/lib/data/customer"
import { ProductCard } from "@/components/product-card"
import { Carousel } from "@/components/carousel"
import { Snowfall } from "@/components/snowfall"
import { GiftsBand } from "@/components/gifts-band"
import { ScrollReveal } from "@/components/scroll-reveal"
import { CalendarIcon, ParcelIcon, ReturnIcon, RulerIcon } from "@/components/icons"
import { HeroRotator, type RotatorSlide } from "@/components/hero-rotator"
import type { HeroSlide, Product } from "@/lib/types"
import { SITE, pageMeta } from "@/lib/seo"

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  const l = isLocale(locale) ? locale : "en"
  const t = await getDictionary(l)
  return pageMeta(l, "/", { title: t.meta.title, absoluteTitle: true, description: t.meta.description })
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
  // With few collections stocked, one piece each leaves the row short: fill it with other pieces, newest first.
  for (const p of products) {
    if (out.length >= 8) break
    if (p.thumbnail && !out.includes(p)) out.push(p)
  }
  return out.slice(0, 8)
}

/** Only the link address is used here: the right map service for each store (Amap in mainland China). */

/**
 * The home picture is the largest thing on first paint, so it loads first, sized to the screen
 * (a phone gets a phone-width file, not the 2400 px original) and in AVIF or WebP.
 */
function heroImage(hero: HeroSlide) {
  const common = { alt: hero.alt, sizes: "100vw", loading: "eager", fetchPriority: "high" } as const
  const { props } = getImageProps({ ...common, src: hero.image_url, width: 2400, height: 1600 })
  const mobile = hero.mobile_image_url ? getImageProps({ ...common, src: hero.mobile_image_url, width: 1600, height: 2400 }).props.srcSet : undefined
  return { props, mobile }
}

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params
  const locale = raw as Locale
  const [t, home, collections, categories, products, wish, settings] = await Promise.all([
    getDictionary(locale),
    getHomeContent(locale),
    getListedCollections(locale),
    getCategories(locale),
    listProducts(locale, {}),
    getWishlistIds(),
    getSettings(locale).catch(() => ({} as Record<string, string>)),
  ])
  // Seasonal: staff switch it under Website > Texts and contacts ("off" hides it).
  const snow = !/^(off|no|false|0)$/i.test((settings.hero_snow ?? "on").trim())
  const giftsOn = !/^(off|no|false|0)$/i.test((settings.gifts_band ?? "on").trim()) && !!settings.gifts_band_video && !!settings.gifts_band_image
  // Words and links under the seasonal pictures are staff settings; only a page on this site is accepted as a link.
  const onSite = (v?: string) => { const p = (v ?? "").trim(); return p.startsWith("/") && !p.startsWith("//") ? p : null }
  const mapLabels = { google: t.service.directions_google, apple: t.service.directions_apple, amap: t.service.directions_amap, alt: t.service.map_alt }
  const giftsLink = onSite(settings.gifts_band_link)
  const pieceBoxOn = /^(on|yes|true|1)$/i.test((settings.piece_box ?? "").trim()) && !!settings.piece_box_image
  const pieceBoxLink = onSite(settings.piece_box_link)
  // A hero link to a collection with no pieces yet would end on an empty page, so it goes to all jewellery instead.
  const heroHref = (link: string) => {
    const m = link.match(/^\/collections\/([a-z0-9-]+)\/?$/)
    return m && !collections.some((c) => c.handle === m[1]) ? "/jewellery" : link
  }
  const hero = home.hero_slides[0]
  const heroImg = hero ? heroImage(hero) : null
  // One still picture keeps the plain hero below. A clip, or several slides, use the rotating hero.
  const useRotator = home.hero_slides.length > 0 && (home.hero_slides.length > 1 || !!hero?.video_url)
  const liveSlides: RotatorSlide[] = useRotator
    ? home.hero_slides.map((h) => {
        const { props, mobile } = heroImage(h)
        return {
          id: h.id, src: props.src, srcSet: props.srcSet, mobileSrcSet: mobile, alt: h.alt, title: h.title, href: h.link ? `/${locale}${heroHref(h.link)}` : null,
          label: h.button_label || t.home.discover, tone: h.tone,
          video: h.video_url ? { src: h.video_url, mobileSrc: h.mobile_video_url ?? undefined } : undefined,
        }
      })
    : []
  const href = (p: string) => `/${locale}${p}`
  const titleOf = new Map(collections.map((c) => [c.handle, c.title]))
  const listed = new Set(collections.map((c) => c.handle))
  const stories = home.collection_stories.filter((s) => listed.has(s.collection_handle)).sort((a, b) => (a.family === b.family ? a.rank - b.rank : a.family === "rare" ? -1 : 1))
  const selected = pickSelected(products, collections.map((c) => c.handle))
  const wished = new Set(wish)
  const carousel = { previous: t.home.previous, next: t.home.next }
  const shopCategories = categories
    .filter((c) => c.handle !== "high-jewellery")
    .map((c) => ({ ...c, image: products.find((p) => p.thumbnail && p.categories?.some((x) => x.id === c.id))?.thumbnail }))
    .filter((c) => c.image)

  const orgLd = {
    "@context": "https://schema.org",
    "@type": "JewelryStore",
    name: "Rich & Rare",
    alternateName: "RichandRare",
    url: SITE,
    logo: `${SITE}/logo.png`,
    foundingDate: "2014",
    founder: { "@type": "Person", name: "Elsa Zhao" },
    sameAs: [
      "https://www.instagram.com/richandrare_jewellery",
      "https://www.facebook.com/richandrarejewellery/",
    ],
  }
  const siteLd = { "@context": "https://schema.org", "@type": "WebSite", name: "Rich & Rare", url: SITE, inLanguage: locale }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify([orgLd, siteLd]).replace(/</g, "\\u003c") }} />
      {useRotator && (
        <HeroRotator slides={liveSlides} labels={{ group: t.home.collections_title, goTo: t.home.discover, pause: t.home.pause, play: t.home.play }}>
          {snow && !liveSlides.some((x) => x.video) && <Snowfall />}
        </HeroRotator>
      )}

      {!useRotator && hero && heroImg && (
        <section className="hero" data-tone={hero.tone} aria-label={hero.title}>
          <picture>
            {/* The upright crop goes to every upright screen, tablets included; width alone would hand them the wide one. */}
            {heroImg.mobile && <source media="(max-aspect-ratio: 11/10)" srcSet={heroImg.mobile} sizes="100vw" />}
            <img {...heroImg.props} alt={hero.alt} />
          </picture>
          {snow && <Snowfall />}
          <div className="hero-copy">
            <h1>{hero.title}</h1>
            {hero.link && <Link className="hero-link" href={href(heroHref(hero.link))}>{hero.button_label || t.home.discover}</Link>}
          </div>
          {hero.is_placeholder && <span className="placeholder-flag">{t.common.placeholder_photo}</span>}
        </section>
      )}

      {/* One dark run from the hero down to the footer, the way Cartier's festive page does it; only the footer is light. */}
      <div className="h-night">
        {selected.length > 0 && (
          <section className="h-block wrap" aria-labelledby="creations-title">
            <h2 id="creations-title" className="h-title">{t.home.creations_title}</h2>
            <Carousel className="h-creations" labels={carousel} labelledBy="creations-title">
              {selected.map((p) => (
                <ProductCard key={p.id} product={p} locale={locale} t={t} wished={wished.has(p.id)} sizes="(min-width: 1200px) 25vw, (min-width: 720px) 33vw, 70vw" />
              ))}
            </Carousel>
            <p className="h-more"><Link className="more-link" href={href("/jewellery")}>{t.nav.all_collections}</Link></p>
          </section>
        )}

      {giftsOn && (
        <GiftsBand video={settings.gifts_band_video} videoMobile={settings.gifts_band_video_mobile || undefined} image={settings.gifts_band_image} imageMobile={settings.gifts_band_image_mobile || undefined}>
          {(settings.gifts_band_title || settings.gifts_band_text) && (
            <div className="h-caption h-caption--over" role="group" aria-labelledby={settings.gifts_band_title ? "gifts-title" : undefined}>
              {settings.gifts_band_title && <h2 id="gifts-title">{settings.gifts_band_title}</h2>}
              {settings.gifts_band_text && <p>{settings.gifts_band_text}</p>}
              {settings.gifts_band_link_label && giftsLink && <Link className="more-link" href={href(giftsLink)}>{settings.gifts_band_link_label}</Link>}
            </div>
          )}
        </GiftsBand>
      )}

      {shopCategories.length > 0 && (
        <section className="h-block wrap" aria-labelledby="categories-title">
          <h2 id="categories-title" className="h-title">{t.home.categories_title}</h2>
          <Carousel className="h-tiles" labels={carousel} labelledBy="categories-title">
            {shopCategories.map((c) => (
              <li key={c.id}>
                <Link className="h-tile" href={href(`/c/${c.handle}`)}>
                  <div className="h-tile-pic"><Image src={c.image!} alt="" fill sizes="(min-width: 1200px) 20vw, (min-width: 720px) 30vw, 45vw" /></div>
                  <span>{c.name}</span>
                </Link>
              </li>
            ))}
          </Carousel>
        </section>
      )}

      {pieceBoxOn && (
        <section className="h-piecebox wrap" aria-label={settings.piece_box_title || undefined}>
          <div className="h-piecebox-pic">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={settings.piece_box_image} alt="" width={1080} height={1350} loading="lazy" decoding="async" />
          </div>
          <div className="h-caption">
            {settings.piece_box_title && <h2>{settings.piece_box_title}</h2>}
            {settings.piece_box_text && <p>{settings.piece_box_text}</p>}
            {settings.piece_box_link_label && pieceBoxLink && <Link className="more-link" href={href(pieceBoxLink)}>{settings.piece_box_link_label}</Link>}
          </div>
        </section>
      )}

      <section className="h-feature" aria-labelledby="craft-title">
        {/* Below 1000px the picture sits in a landscape frame and is cropped at the sides, so it is drawn wider than the screen. */}
        <div className="h-feature-pic">
          <Image src="/images/craft.webp" alt="" fill sizes="(max-width: 719px) 160vw, (max-width: 999px) 120vw, 100vw" />
        </div>
        <div className="h-feature-copy">
          <h2 id="craft-title">{t.home.craft_title}</h2>
          <Link className="hero-link" href={href("/info/about")}>{t.home.craft_link}</Link>
        </div>
      </section>

      </div>

      <div className="h-day">
      {stories.length > 0 && (
        <section className="h-block wrap" aria-labelledby="collections-title">
          <h2 id="collections-title" className="h-title">{t.home.collections_title}</h2>
          <Carousel className="h-tiles h-tiles--photo" labels={carousel} labelledBy="collections-title">
            {stories.map((s) => (
              <li key={s.id}>
                <Link className="h-tile" href={href(`/collections/${s.collection_handle}`)}>
                  <div className="h-tile-pic">{(s.thumbnail_url || s.banner_url) && <Image src={(s.thumbnail_url || s.banner_url)!} alt="" fill sizes="(min-width: 1200px) 20vw, (min-width: 720px) 30vw, 45vw" />}</div>
                  <span>{titleOf.get(s.collection_handle) ?? s.collection_handle}</span>
                </Link>
              </li>
            ))}
          </Carousel>
        </section>
      )}

      <section className="h-block wrap h-boutiques" aria-labelledby="boutiques-title">
        <h2 id="boutiques-title" className="h-title">{t.home.boutiques_title}</h2>
        <div className="h-boutique-list">
          {home.boutiques.map((b) => (
            <div key={b.id} className="h-boutique">
              <BoutiqueMap boutique={b} locale={locale} labels={mapLabels} />
              <h3>{b.name}</h3>
              <p>{b.address}</p>
              <p className="muted">{b.hours}</p>
            </div>
          ))}
        </div>
        <div className="h-visit">
          <p>{t.home.visit_text}</p>
          <Link className="btn" href={href("/client-service#appointment")}>{t.home.service_appointment}</Link>
        </div>
      </section>

      <nav className="h-services" aria-labelledby="services-title">
        <div className="wrap">
          <h2 id="services-title" className="h-title">{t.home.services_title}</h2>
          <ul>
            <li><Link href={href("/info/delivery")}><ParcelIcon /><strong>{t.home.service_delivery}</strong><span>{t.home.service_delivery_note}</span></Link></li>
            <li><Link href={href("/client-service#appointment")}><CalendarIcon /><strong>{t.home.service_appointment}</strong><span>{t.home.service_appointment_note}</span></Link></li>
            <li><Link href={href("/info/returns")}><ReturnIcon /><strong>{t.home.service_returns}</strong><span>{t.home.service_returns_note}</span></Link></li>
            <li><Link href={href("/info/care")}><RulerIcon /><strong>{t.home.service_care}</strong><span>{t.home.service_care_note}</span></Link></li>
          </ul>
        </div>
      </nav>
      </div>
      <ScrollReveal />
    </>
  )
}
