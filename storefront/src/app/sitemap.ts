import type { MetadataRoute } from "next"
import { HTML_LANG, LOCALES } from "@/lib/i18n"
import { SITE } from "@/lib/seo"
import { HIDDEN_FROM_NAV, getCategories, getListedCollections, listProducts } from "@/lib/data/catalog"
import { getFooterPages } from "@/lib/data/content"

export const revalidate = 3600

/** Every public page in all six languages, each listing its other-language versions. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // A part the shop cannot answer for right now is left out rather than failing the whole map.
  const safe = async <T,>(p: Promise<T[]>): Promise<T[]> => p.catch(() => [])
  const [categories, collections, pages, products] = await Promise.all([
    safe(getCategories("en")),
    safe(getListedCollections("en")),
    safe(getFooterPages("en")),
    safe(listProducts("en", {}, { fields: "id,handle" })),
  ])
  const paths = [
    "",
    "/jewellery",
    "/client-service",
    "/press",
    ...categories.filter((c) => !HIDDEN_FROM_NAV.has(c.handle)).map((c) => `/c/${c.handle}`),
    ...collections.map((c) => `/collections/${c.handle}`),
    ...pages.map((p) => `/info/${p.handle}`),
    ...products.map((p) => `/p/${p.handle}`),
  ]
  return paths.flatMap((path) => {
    const languages = Object.fromEntries(LOCALES.map((l) => [HTML_LANG[l], `${SITE}/${l}${path}`]))
    return LOCALES.map((l) => ({ url: `${SITE}/${l}${path}`, alternates: { languages: { ...languages, "x-default": `${SITE}/en${path}` } } }))
  })
}
