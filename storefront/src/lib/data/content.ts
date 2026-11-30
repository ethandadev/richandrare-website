import "server-only"
import { cache } from "react"
import { medusa } from "../medusa"
import type { Locale } from "../i18n"
import type { Boutique, CollectionStory, HeroSlide, Page, PressItem } from "../types"

const TTL = 60

export const getHomeContent = cache(async (locale: Locale) =>
  medusa<{
    hero_slides: HeroSlide[]
    collection_stories: CollectionStory[]
    press: PressItem[]
    boutiques: Boutique[]
    settings: Record<string, string>
  }>("/store/content/home", { locale, revalidate: TTL, tags: ["content"] })
)

export const getSettings = cache(async (locale: Locale) =>
  (await medusa<{ settings: Record<string, string> }>("/store/content/settings", { locale, revalidate: TTL, tags: ["content"] })).settings
)

export const getBoutiques = cache(async (locale: Locale) =>
  (await medusa<{ boutiques: Boutique[] }>("/store/content/boutiques", { locale, revalidate: TTL, tags: ["content"] })).boutiques
)

export const getPress = cache(async (locale: Locale) =>
  (await medusa<{ press: PressItem[] }>("/store/content/press", { locale, revalidate: TTL, tags: ["content"] })).press
)

export const getFooterPages = cache(async (locale: Locale) =>
  (await medusa<{ pages: Pick<Page, "id" | "handle" | "title" | "footer_group">[] }>("/store/content/pages", { locale, revalidate: TTL, tags: ["content"] })).pages
)

export const getPage = cache(async (handle: string, locale: Locale): Promise<Page | null> => {
  try {
    return (await medusa<{ page: Page }>(`/store/content/pages/${encodeURIComponent(handle)}`, { locale, revalidate: TTL, tags: ["content"] })).page
  } catch (e: any) {
    if (e?.status === 404) return null
    throw e
  }
})
