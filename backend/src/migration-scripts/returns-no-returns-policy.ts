import type { ExecArgs } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"
import { CONTENT_MODULE } from "../modules/content"
import { RETURNS } from "../scripts/data/site-content"
import { revalidateStorefront } from "../lib/revalidate"

const CODE: Record<string, keyof typeof RETURNS> = { "zh-HK": "zh-HK", "zh-CN": "zh-CN", "fr-FR": "fr-FR", "es-ES": "es-ES", "ja-JP": "ja-JP" }

/**
 * Replaces the placeholder returns page (a draft saying the policy was being finalised) with the no returns,
 * no refunds policy. A page staff have already edited is left alone: only text that still carries the
 * draft marker is replaced.
 */
export default async function returnsNoReturnsPolicy({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const content: any = container.resolve(CONTENT_MODULE)
  const translation: any = container.resolve(Modules.TRANSLATION)
  const [page] = await content.listPages({ handle: "returns" })
  if (!page) return
  if (!/is being finalised|waiting for review/i.test(page.body)) {
    logger.info("Returns page already edited, left as it is")
    return
  }
  await content.updatePages({ id: page.id, body: RETURNS.en })
  const rows = await translation.listTranslations({ reference_id: page.id })
  for (const row of rows) {
    const key = CODE[row.locale_code]
    if (key) await translation.updateTranslations({ id: row.id, translations: { ...row.translations, body: RETURNS[key] } })
  }
  await revalidateStorefront(["content"])
  logger.info("Returns page now states the no returns, no refunds policy")
}
