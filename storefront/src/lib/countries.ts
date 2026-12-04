import { HTML_LANG, type Locale } from "./i18n"

/** Each language's own country, listed second after Hong Kong. */
const HOME: Partial<Record<Locale, string>> = { "zh-cn": "cn", fr: "fr", es: "es", ja: "jp" }

/** Short, everyday country names: "Hong Kong" and "香港", not "Hong Kong SAR China". */
export function countryName(code: string, locale: Locale): string {
  const c = code.toUpperCase()
  try {
    const short = new Intl.DisplayNames([HTML_LANG[locale]], { type: "region", style: "short" }).of(c) ?? c
    // "UK" and "US" are the only short forms that read worse than the full name, so they are written out.
    return /^[A-Z]{2,3}$/.test(short) ? (new Intl.DisplayNames([HTML_LANG[locale]], { type: "region", style: "long" }).of(c) ?? short) : short
  } catch {
    return c
  }
}

/** Hong Kong first (the boutique and most buyers), then the language's own country, then the rest in that language's order. */
export function countryList(codes: string[], locale: Locale): { code: string; name: string }[] {
  const all = codes.map((c) => ({ code: c.toLowerCase(), name: countryName(c, locale) }))
  const pinned = ["hk", HOME[locale]].filter(Boolean) as string[]
  const collator = new Intl.Collator(HTML_LANG[locale])
  const rest = all.filter((c) => !pinned.includes(c.code)).sort((a, b) => collator.compare(a.name, b.name))
  return [...pinned.map((p) => all.find((c) => c.code === p)).filter((c): c is { code: string; name: string } => !!c), ...rest]
}
