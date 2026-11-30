import type { MedusaRequest } from "@medusajs/framework/http"
import { applyTranslations } from "@medusajs/framework/utils"

/** The site's six languages, as Medusa locale codes. English is the base text. */
export const SITE_LOCALES = ["en-US", "zh-HK", "zh-CN", "fr-FR", "es-ES", "ja-JP"] as const

export function requestLocale(req: MedusaRequest): string | undefined {
  const l = (req as any).locale as string | undefined
  if (!l || l.toLowerCase().startsWith("en")) return undefined
  return SITE_LOCALES.find((c) => c.toLowerCase() === l.toLowerCase())
}

export async function translate<T extends object>(req: MedusaRequest, objects: T[]): Promise<T[]> {
  const localeCode = requestLocale(req)
  if (localeCode && objects.length) {
    await applyTranslations({ localeCode, objects: objects as any[], container: req.scope })
  }
  return objects
}
