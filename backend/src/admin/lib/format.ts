/** Admin language to a date locale: English reads day first (en-GB), Chinese follows Hong Kong or mainland style. */
const DATE_LOCALE: Record<string, string> = { en: "en-GB", zhTW: "zh-HK", zhCN: "zh-CN" }

export function formatDateTime(value: string | number | Date, lang: string | undefined): string {
  return new Date(value).toLocaleString(DATE_LOCALE[lang || "en"] || "en-GB", { dateStyle: "medium", timeStyle: "short" })
}

/** Site language codes as stored on requests, shown in their own language. */
const SITE_LANGUAGE: Record<string, string> = {
  en: "English",
  "zh-hk": "繁體中文",
  "zh-cn": "简体中文",
  fr: "Français",
  es: "Español",
  ja: "日本語",
}

export function siteLanguageName(code: string | null | undefined): string | null {
  if (!code) return null
  const c = code.toLowerCase()
  return SITE_LANGUAGE[c] || SITE_LANGUAGE[c.split("-")[0]] || code
}
