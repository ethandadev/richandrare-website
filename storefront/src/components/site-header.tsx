import type { Locale } from "@/lib/i18n"
import type { Dictionary } from "@/lib/dictionary"
import type { Category, Collection, CollectionStory } from "@/lib/types"
import { HIDDEN_FROM_NAV } from "@/lib/data/catalog"
import { HeaderClient, type NavCollection } from "./header-client"

type Props = {
  locale: Locale
  t: Dictionary["nav"]
  categories: Category[]
  collections: Collection[]
  stories: CollectionStory[]
  bagCount: number
  wishCount: number
  heroTone: "light" | "dark"
}

export function SiteHeader({ locale, t, categories, collections, stories, bagCount, wishCount, heroTone }: Props) {
  const storyByHandle = new Map(stories.map((s) => [s.collection_handle, s]))
  const navCollections: NavCollection[] = collections.map((c) => ({
    handle: c.handle,
    title: c.title,
    family: (c.metadata?.family as "rich" | "rare") ?? storyByHandle.get(c.handle)?.family ?? "rich",
    thumb: storyByHandle.get(c.handle)?.thumbnail_url ?? null,
  }))
  return (
    <HeaderClient
      locale={locale}
      t={t}
      categories={categories.filter((c) => !HIDDEN_FROM_NAV.has(c.handle)).map((c) => ({ handle: c.handle, name: c.name }))}
      collections={navCollections}
      bagCount={bagCount}
      wishCount={wishCount}
      heroTone={heroTone}
    />
  )
}
