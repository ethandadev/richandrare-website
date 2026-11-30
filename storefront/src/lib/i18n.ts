export const LOCALES = ["en", "zh-hk", "zh-cn", "fr", "es", "ja"] as const
export type Locale = (typeof LOCALES)[number]
export const DEFAULT_LOCALE: Locale = "en"

/** Medusa locale code for each site address. English is the base text, so it sends none. */
export const MEDUSA_LOCALE: Record<Locale, string | null> = {
  en: null,
  "zh-hk": "zh-HK",
  "zh-cn": "zh-CN",
  fr: "fr-FR",
  es: "es-ES",
  ja: "ja-JP",
}

/** For <html lang>, hreflang and number formatting. */
export const HTML_LANG: Record<Locale, string> = {
  en: "en",
  "zh-hk": "zh-Hant-HK",
  "zh-cn": "zh-Hans-CN",
  fr: "fr",
  es: "es",
  ja: "ja",
}

export const LOCALE_NAMES: Record<Locale, string> = {
  en: "English",
  "zh-hk": "繁體中文",
  "zh-cn": "简体中文",
  fr: "Français",
  es: "Español",
  ja: "日本語",
}

export function isLocale(v: string | undefined): v is Locale {
  return !!v && (LOCALES as readonly string[]).includes(v)
}

/** Best match from an Accept-Language header, used only to suggest a language, never to redirect. */
export function matchLocale(header: string | null): Locale | null {
  if (!header) return null
  const tags = header.split(",").map((p) => p.split(";")[0].trim().toLowerCase())
  for (const tag of tags) {
    if (tag === "zh-hk" || tag === "zh-tw" || tag === "zh-hant" || tag.startsWith("zh-hant")) return "zh-hk"
    if (tag.startsWith("zh")) return "zh-cn"
    const base = tag.split("-")[0]
    if (isLocale(base)) return base
  }
  return null
}
