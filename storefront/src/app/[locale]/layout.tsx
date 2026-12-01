import type { Metadata, Viewport } from "next"
import { notFound } from "next/navigation"
import { Bodoni_Moda, Instrument_Sans } from "next/font/google"
import "../globals.css"
import "@/styles/motion.css"
import { HTML_LANG, isLocale, LOCALES, type Locale } from "@/lib/i18n"
import { getDictionary } from "@/lib/dictionary"
import { getCategories, getCollections, getCollectionStories } from "@/lib/data/catalog"
import { getFooterPages, getHomeContent, getSettings } from "@/lib/data/content"
import { getCart } from "@/lib/data/cart"
import { getWishlistIds } from "@/lib/data/customer"
import { SiteHeader } from "@/components/site-header"
import { SiteFooter } from "@/components/site-footer"
import { LangBar } from "@/components/lang-bar"
import { ToastProvider } from "@/components/toast"
import { motionScript } from "@/lib/motion-script"

// High-contrast Didone with optical sizes: fine hairlines at display size, sturdier at text size. Echoes the engraved capitals of the logo.
// `subsets` only picks which files are preloaded: accented letters outside basic Latin still load when a page uses them.
const display = Bodoni_Moda({ subsets: ["latin"], axes: ["opsz"], variable: "--font-display", display: "swap" })
// The italic is used for one line in the footer, so it loads when needed instead of competing with the first paint.
const displayItalic = Bodoni_Moda({ subsets: ["latin"], style: "italic", axes: ["opsz"], variable: "--font-display-italic", display: "swap", preload: false })
const instrument = Instrument_Sans({ subsets: ["latin"], variable: "--font-instrument", display: "swap" })

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:8000"

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }))
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#10161f" },
  ],
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  const t = await getDictionary(locale)
  return {
    metadataBase: new URL(SITE),
    title: { default: t.meta.title, template: `%s | ${t.meta.title}` },
    description: t.meta.description,
    alternates: { languages: Object.fromEntries(LOCALES.map((l) => [HTML_LANG[l], `/${l}`])) },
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
  const [t, categories, collections, stories, settings, pages, cart, wishlist, home] = await Promise.all([
    getDictionary(locale),
    getCategories(locale),
    getCollections(locale),
    getCollectionStories(locale),
    getSettings(locale),
    getFooterPages(locale),
    getCart(locale).catch(() => null),
    getWishlistIds(),
    getHomeContent(locale),
  ])
  const bagCount = cart?.items.reduce((n, i) => n + i.quantity, 0) ?? 0
  const heroTone = home.hero_slides[0]?.tone ?? "dark"

  return (
    <html lang={HTML_LANG[locale]} className={`${display.variable} ${displayItalic.variable} ${instrument.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <script dangerouslySetInnerHTML={{ __html: motionScript }} />
      </head>
      <body>
        <ToastProvider>
          <a className="skip" href="#main">{t.nav.skip}</a>
          <LangBar locale={locale} t={t.lang} closeLabel={t.common.close} />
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
        </ToastProvider>
      </body>
    </html>
  )
}
