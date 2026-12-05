import type { Metadata, Viewport } from "next"
import { INDEXABLE } from "@/lib/seo"
import { notFound } from "next/navigation"
import { Instrument_Sans } from "next/font/google"
import localFont from "next/font/local"
import "../globals.css"
import "@/styles/motion.css"
import { HTML_LANG, isLocale, LOCALE_NAMES, LOCALES, type Locale } from "@/lib/i18n"
import { getDictionary } from "@/lib/dictionary"
import { getCategories, getListedCollections, getCollectionStories } from "@/lib/data/catalog"
import { getFooterPages, getHomeContent, getSettings } from "@/lib/data/content"
import { getCart } from "@/lib/data/cart"
import { getWishlistIds } from "@/lib/data/customer"
import { getAuthToken } from "@/lib/data/session"
import { SiteHeader } from "@/components/site-header"
import { SiteFooter } from "@/components/site-footer"
import { LangBar, type LangOffers } from "@/components/lang-bar"
import { ToastProvider } from "@/components/toast"
import { NavPending } from "@/components/nav-pending"
import { Suspense } from "react"
import { motionScript } from "@/lib/motion-script"

// High-contrast Didone with optical sizes: fine hairlines at display size, sturdier at text size. Echoes the engraved capitals of the logo.
// Self-hosted Latin files with the weight fixed at 400, the only weight the site sets in Bodoni: about half
// the size of Google's files with every weight (scripts/make-fonts.py). Chinese and Japanese text uses the
// system serif fonts named in globals.css, so no large CJK font is ever downloaded.
// next/font needs the options written out, so the Latin range is repeated in both.
const display = localFont({
  src: "../../fonts/bodoni-moda-latin.woff2",
  weight: "400",
  style: "normal",
  variable: "--font-display",
  display: "swap",
  adjustFontFallback: "Times New Roman",
  declarations: [{ prop: "unicode-range", value: "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD" }],
})
// The italic is used for one line in the footer, so it loads when needed instead of competing with the first paint.
const displayItalic = localFont({
  src: "../../fonts/bodoni-moda-italic-latin.woff2",
  weight: "400",
  style: "italic",
  variable: "--font-display-italic",
  display: "swap",
  preload: false,
  adjustFontFallback: "Times New Roman",
  declarations: [{ prop: "unicode-range", value: "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD" }],
})
const instrument = Instrument_Sans({ subsets: ["latin"], variable: "--font-instrument", display: "swap" })

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:8000"

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }))
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#1b2538" },
  ],
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  const t = await getDictionary(locale)
  return {
    metadataBase: new URL(SITE),
    ...(INDEXABLE ? {} : { robots: { index: false, follow: false } }),
    title: { default: t.meta.title, template: `%s | ${t.meta.title}` },
    description: t.meta.description,
    // Each public page sets its own language links and canonical address (lib/seo.ts).
    openGraph: {
      type: "website",
      siteName: "Rich & Rare",
      title: t.meta.title,
      description: t.meta.description,
      locale: HTML_LANG[locale].replace(/-/g, "_"),
      images: [{ url: "/og.jpg", width: 1200, height: 630, alt: "Rich & Rare Jewellery" }],
    },
    twitter: { card: "summary_large_image", title: t.meta.title, description: t.meta.description, images: ["/og.jpg"] },
  }
}

/** Runs before first paint so a chosen light or dark theme never flashes the other one. */
const themeScript = `try{var t=localStorage.getItem("rr_theme");if(t==="light"||t==="dark")document.documentElement.setAttribute("data-theme",t)}catch(e){}`

export default async function LocaleLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params
  if (!isLocale(raw)) notFound()
  const locale: Locale = raw
  const [t, categories, collections, stories, settings, pages, cart, wishlist, home, token] = await Promise.all([
    getDictionary(locale),
    getCategories(locale),
    getListedCollections(locale),
    getCollectionStories(locale),
    getSettings(locale),
    getFooterPages(locale),
    getCart(locale).catch(() => null),
    getWishlistIds(),
    getHomeContent(locale),
    getAuthToken(),
  ])
  // Each language's own offer to switch to it, named in that language.
  const offers = Object.fromEntries(
    await Promise.all(LOCALES.map(async (l) => {
      const d = (await getDictionary(l)).lang
      // French and Spanish write language names in lower case inside a sentence ("en français").
      const name = l === "fr" || l === "es" ? LOCALE_NAMES[l].toLocaleLowerCase(l) : LOCALE_NAMES[l]
      return [l, { suggest: d.suggest.replace("{language}", name), switch: d.switch }] as const
    }))
  ) as LangOffers
  const bagCount = cart?.items.reduce((n, i) => n + i.quantity, 0) ?? 0
  const heroTone = home.hero_slides[0]?.tone ?? "dark"

  return (
    <html lang={HTML_LANG[locale]} className={`${display.variable} ${displayItalic.variable} ${instrument.variable}`} data-signed-in={token ? "true" : "false"} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <script dangerouslySetInnerHTML={{ __html: motionScript }} />
      </head>
      <body>
        <ToastProvider closeLabel={t.common.close}>
          <a className="skip" href="#main">{t.nav.skip}</a>
          <noscript><p className="noscript-note">{t.common.noscript}</p></noscript>
          <SiteHeader
            locale={locale}
            t={t.nav}
            categories={categories}
            collections={collections}
            stories={stories}
            bagCount={bagCount}
            wishCount={wishlist.length}
            heroTone={heroTone}
          />
          <main id="main" tabIndex={-1}>{children}</main>
          <SiteFooter locale={locale} t={t} pages={pages} settings={settings} />
          {/* Fixed to the bottom of the screen, so it comes last: Tab reaches it after the footer, not before the header. */}
          <LangBar locale={locale} t={t.lang} closeLabel={t.common.close} offers={offers} />
          <Suspense fallback={null}><NavPending /></Suspense>
        </ToastProvider>
      </body>
    </html>
  )
}
