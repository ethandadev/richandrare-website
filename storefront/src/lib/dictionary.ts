import "server-only"
import type { Locale } from "./i18n"
import type en from "./dictionaries/en.json"

export type Dictionary = typeof en

const loaders: Record<Locale, () => Promise<Dictionary>> = {
  en: () => import("./dictionaries/en.json").then((m) => m.default),
  "zh-hk": () => import("./dictionaries/zh-hk.json").then((m) => m.default as Dictionary),
  "zh-cn": () => import("./dictionaries/zh-cn.json").then((m) => m.default as Dictionary),
  fr: () => import("./dictionaries/fr.json").then((m) => m.default as Dictionary),
  es: () => import("./dictionaries/es.json").then((m) => m.default as Dictionary),
  ja: () => import("./dictionaries/ja.json").then((m) => m.default as Dictionary),
}

export async function getDictionary(locale: Locale): Promise<Dictionary> {
  return loaders[locale]()
}
