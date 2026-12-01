import Link from "next/link"
import { directionLinks, type BoutiqueMapLabels } from "@/components/boutique-map"
import Image, { getImageProps } from "next/image"
import type { Metadata } from "next"
import { isLocale, type Locale } from "@/lib/i18n"
import { getDictionary } from "@/lib/dictionary"
import { fill } from "@/lib/format"
import { getCategories, getCollections, listProducts } from "@/lib/data/catalog"
import { getHomeContent, getSettings } from "@/lib/data/content"
import { getWishlistIds } from "@/lib/data/customer"
import { ProductCard } from "@/components/product-card"
import { PinIcon } from "@/components/icons"
import { Carousel } from "@/components/carousel"
import { Snowfall } from "@/components/snowfall"
import { HeroRotator, type RotatorSlide } from "@/components/hero-rotator"
import type { HeroSlide, Product } from "@/lib/types"
import { pageMeta } from "@/lib/seo"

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
  return out.slice(0, 8)
}

/** Only the link address is used here: the right map service for each store (Amap in mainland China). */
const NO_LABELS: BoutiqueMapLabels = { google: "", apple: "", amap: "", alt: "" }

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

/** Colour variants of the home page for the owner to compare; staff content is untouched. */
export type HomeVariant = "a" | "b" | "c"

/** Which tone of text sits well on each collection picture, judged from the pictures themselves. */
const BANNER_TONE: Record<string, "light" | "dark"> = { ancient: "light", artisan: "dark", black: "light", festival: "dark", collector: "dark", attitude: "dark", alphabet: "dark", "magic-puzzle": "dark" }
/** A pale tint taken from each collection's own picture, used behind its pieces in variant B. */
const TINT: Record<string, string> = { collector: "#dde9e0", ancient: "#efe0c2", artisan: "#f4e4a8", festival: "#f6e6bd", black: "#e6dcd6", attitude: "#f1e3cd", alphabet: "#f3ecda", "magic-puzzle": "#ece8e2" }

export default async function Home({ params, variant }: { params: Promise<{ locale: string }>; variant?: HomeVariant }) {
  const { locale: raw } = await params
  const locale = raw as Locale
  const [t, home, collections, categories, products, wish, settings] = await Promise.all([
    getDictionary(locale),
    getHomeContent(locale),
    getCollections(locale),
    getCategories(locale),
    listProducts(locale, {}),
    getWishlistIds(),
    getSettings(locale).catch(() => ({} as Record<string, string>)),
  ])
  // Seasonal: staff switch it under Website > Texts and contacts ("off" hides it).
  const snow = !/^(off|no|false|0)$/i.test((settings.hero_snow ?? "on").trim())
  const hero = home.hero_slides[0]
  const heroImg = hero ? heroImage(hero) : null
  // One still picture keeps the plain hero below. A clip, or several slides, use the rotating hero.
  const useRotator = !variant && home.hero_slides.length > 0 && (home.hero_slides.length > 1 || !!hero?.video_url)
  const liveSlides: RotatorSlide[] = useRotator
    ? home.hero_slides.map((h) => {
        const { props, mobile } = heroImage(h)
        return {
          id: h.id, src: props.src, srcSet: props.srcSet, mobileSrcSet: mobile, alt: h.alt, title: h.title, href: h.link ? `/${locale}${h.link}` : null,
          label: h.button_label || t.home.discover, tone: h.tone,
          video: h.video_url ? { src: h.video_url, mobileSrc: h.mobile_video_url ?? undefined } : undefined,
        }
      })
    : []
  const href = (p: string) => `/${locale}${p}`
  const titleOf = new Map(collections.map((c) => [c.handle, c.title]))
  const stories = [...home.collection_stories].sort((a, b) => (a.family === b.family ? a.rank - b.rank : a.family === "rare" ? -1 : 1))
  const heroHandle = hero?.link?.split("/").pop()
  // Two editorial pictures: the first Rare and the first Rich collection that the hero doesn't already show.
  const pair = (["rare", "rich"] as const)
    .map((f) => stories.find((s) => s.family === f && s.banner_url && s.collection_handle !== heroHandle))
    .filter((s): s is NonNullable<typeof s> => !!s)
  const selected = pickSelected(products, collections.map((c) => c.handle))
  const wished = new Set(wish)
  const carousel = { previous: t.home.previous, next: t.home.next }
  const shopCategories = categories
    .filter((c) => c.handle !== "high-jewellery")
    .map((c) => ({ ...c, image: products.find((p) => p.thumbnail && p.categories?.some((x) => x.id === c.id))?.thumbnail }))
    .filter((c) => c.image)

  const byHandle = (h: string) => stories.find((x) => x.collection_handle === h && x.banner_url)
  const rotator: RotatorSlide[] = variant === "a"
    ? ["ancient", "artisan", "black", "festival", "collector"].map(byHandle).filter((x): x is NonNullable<typeof x> => !!x).map((x) => {
        const { props } = getImageProps({ src: x.banner_url!, alt: "", width: 1903, height: 920, sizes: "100vw" })
        return { id: x.id, src: props.src, srcSet: props.srcSet, alt: "", title: titleOf.get(x.collection_handle) ?? x.collection_handle, href: href(`/collections/${x.collection_handle}`), label: t.home.discover, tone: BANNER_TONE[x.collection_handle] ?? "dark" }
      })
    : []
  const triptych = variant === "b"
    ? ["collector", "ancient", "artisan"].map((h) => {
        const c = collections.find((x) => x.handle === h)
        const piece = products.find((p) => p.collection?.handle === h && p.thumbnail)
        return c && piece ? { handle: h, title: c.title, piece } : null
      }).filter((x): x is NonNullable<typeof x> => !!x)
    : []
  const bannerHero = variant === "c" ? byHandle("collector") : null

  return (
    <div className={variant ? `home home--${variant}` : "home"}>
      {variant === "a" && rotator.length > 0 && (
        <HeroRotator slides={rotator} labels={{ group: t.home.collections_title, goTo: t.home.discover, pause: t.home.pause, play: t.home.play }} />
      )}

      {variant === "b" && triptych.length > 0 && (
        <section className="hero hero-triptych" data-tone="dark" aria-label={t.home.collections_title}>
          {triptych.map((x, n) => (
            <Link key={x.handle} href={href(`/collections/${x.handle}`)} className="tri-panel" style={{ background: TINT[x.handle] }}>
              <div className="tri-pic">
                <Image src={x.piece.thumbnail!} alt="" fill sizes="(min-width: 900px) 33vw, 100vw" priority={n === 0} />
              </div>
              <span className="tri-name">{x.title}</span>
              <span className="h-link">{t.home.discover}</span>
            </Link>
          ))}
        </section>
      )}

      {variant === "c" && bannerHero && (
        <section className="hero" data-tone="dark" aria-label={titleOf.get("collector")}>
          <Image src={bannerHero.banner_url!} alt="" fill priority sizes="100vw" style={{ objectFit: "cover" }} />
          <div className="hero-copy">
            <h1>{titleOf.get("collector") ?? "Collector"}</h1>
            <Link className="hero-link" href={href("/collections/collector")}>{t.home.discover}</Link>
          </div>
        </section>
      )}

      {useRotator && (
        <HeroRotator slides={liveSlides} labels={{ group: t.home.collections_title, goTo: t.home.discover, pause: t.home.pause, play: t.home.play }}>
          {snow && !liveSlides.some((x) => x.video) && <Snowfall />}
        </HeroRotator>
      )}

      {!variant && !useRotator && hero && heroImg && (
        <section className="hero" data-tone={hero.tone} aria-label={hero.title}>
          <picture>
            {/* The upright crop goes to every upright screen, tablets included; width alone would hand them the wide one. */}
            {heroImg.mobile && <source media="(orientation: portrait)" srcSet={heroImg.mobile} sizes="100vw" />}
            <img {...heroImg.props} alt={hero.alt} />
          </picture>
          {snow && <Snowfall />}
          <div className="hero-copy">
            <h1>{hero.title}</h1>
            {hero.link && <Link className="hero-link" href={href(hero.link)}>{hero.button_label || t.home.discover}</Link>}
          </div>
          {hero.is_placeholder && <span className="placeholder-flag">{t.common.placeholder_photo}</span>}
        </section>
      )}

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

      {pair.length === 2 && (
        <section className="h-pair">
          {pair.map((s) => {
            const name = titleOf.get(s.collection_handle) ?? s.collection_handle
            return (
              <Link key={s.id} className="h-pair-item" href={href(`/collections/${s.collection_handle}`)}>
                <div className="h-pair-pic">
                  <Image src={s.banner_url!} alt="" fill sizes="(min-width: 720px) 50vw, 100vw" />
                </div>
                <span className="h-pair-name">{name}</span>
                <span className="h-link">{t.home.discover}</span>
              </Link>
            )
          })}
        </section>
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
              <h3>{b.name}</h3>
              <p>{b.address}</p>
              <p className="muted">{b.hours}</p>
              <a className="more-link with-icon" href={directionLinks(b, locale, NO_LABELS)[0].href} target="_blank" rel="noopener noreferrer" aria-label={fill(t.home.map_label, { name: b.name })}>
                <PinIcon />{t.service.map}
              </a>
            </div>
          ))}
        </div>
      </section>

      <nav className="h-services" aria-labelledby="services-title">
        <h2 id="services-title" className="h-title">{t.home.services_title}</h2>
        <ul className="wrap">
          <li><Link className="more-link" href={href("/info/delivery")}>{t.home.service_delivery}</Link></li>
          <li><Link className="more-link" href={href("/client-service#appointment")}>{t.home.service_appointment}</Link></li>
          <li><Link className="more-link" href={href("/info/returns")}>{t.home.service_returns}</Link></li>
          <li><Link className="more-link" href={href("/info/care")}>{t.home.service_care}</Link></li>
        </ul>
      </nav>
    </div>
  )
}
