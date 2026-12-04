import { HTML_LANG, type Locale } from "./i18n"

/** Fill {name} placeholders in a dictionary string. */
export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, k) => (k in values ? String(values[k]) : `{${k}}`))
}

/** Medusa 2 amounts are in major units: 100 means HK$100. */
export function money(amount: number | null | undefined, locale: Locale, currency = "hkd"): string {
  if (amount === null || amount === undefined) return ""
  return new Intl.NumberFormat(HTML_LANG[locale], {
    style: "currency",
    currency: currency.toUpperCase(),
    currencyDisplay: "symbol",
    maximumFractionDigits: Number.isInteger(amount) ? 0 : 2,
  }).format(amount)
}

export function shortDate(iso: string, locale: Locale): string {
  return new Intl.DateTimeFormat(HTML_LANG[locale], { dateStyle: "medium" }).format(new Date(iso))
}

/** Keeps "Rich & Rare" together on one line, so a heading never breaks as "Rich / & Rare". */
export const keepBrand = (s: string) => s.replace(/Rich\s*&\s*Rare/g, "Rich & Rare")
