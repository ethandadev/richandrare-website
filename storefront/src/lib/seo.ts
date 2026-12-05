import type { Metadata } from "next"
import { HTML_LANG, LOCALES, type Locale } from "./i18n"

export const SITE = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:8000").replace(/\/$/, "")
/** Only the real shop address is indexed. Test and preview copies tell search engines to stay away. */
export const INDEXABLE = /^(www\.)?richandrare\.hk$/i.test(new URL(SITE).hostname)
export const OG_IMAGE = { url: "/og.jpg", width: 1200, height: 630, alt: "Rich & Rare Jewellery" }

/** The same page in every language, English as the default, and this address as the canonical one. */
export function alternatesFor(locale: Locale, path: string): NonNullable<Metadata["alternates"]> {
  const p = path === "/" ? "" : path
  return {
    canonical: `/${locale}${p}`,
    languages: {
      ...Object.fromEntries(LOCALES.map((l) => [HTML_LANG[l], `/${l}${p}`])),
      "x-default": `/en${p}`,
    },
  }
}

/**
 * Metadata for a public page: its own title and description in search results and when shared,
 * the house picture unless the page has its own, and links to the page in the other languages.
 */
export function pageMeta(locale: Locale, path: string, m: {
  title: string
  absoluteTitle?: boolean
  description?: string | null
  images?: { url: string; width?: number; height?: number; alt?: string }[]
}): Metadata {
  const description = m.description?.trim().slice(0, 300) || undefined
  const images = m.images?.length ? m.images : [OG_IMAGE]
  const alternates = alternatesFor(locale, path)
  return {
    title: m.absoluteTitle ? { absolute: m.title } : m.title,
    description,
    alternates,
    openGraph: {
      type: "website",
      siteName: "Rich & Rare",
      locale: HTML_LANG[locale].replace(/-/g, "_"),
      url: alternates.canonical as string,
      title: m.title,
      description,
      images,
    },
    twitter: { card: "summary_large_image", title: m.title, description, images: images.map((i) => i.url) },
  }
}
