import type { ExecArgs } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"
import { CONTENT_MODULE } from "../modules/content"
import { CARE_TITLE, COOKIES, FAQ_PAYMENT, PRIVACY, TERMS } from "../scripts/data/policy-text"
import { revalidateStorefront } from "../lib/revalidate"

const CODE = ["en", "zh-HK", "zh-CN", "fr-FR", "es-ES", "ja-JP"] as const
type Code = (typeof CODE)[number]

/** The italic line the seeded pages opened with, in any of the six languages. */
const DRAFT_LINE = /^_(This page is a draft|此頁為草稿|此页为草稿|Cette page est un brouillon|Esta página es un borrador|このページは下書き)[^\n]*_\n\n/

/** The old payments answers that said "at launch" and "will follow". */
const OLD_PAYMENT: Record<Code, string> = {
  en: "Card, Apple Pay and Google Pay are available at launch. Alipay and WeChat Pay will follow.",
  "zh-HK": "開業時接受信用卡、Apple Pay 及 Google Pay。支付寶及微信支付稍後推出。",
  "zh-CN": "上线时支持银行卡、Apple Pay 和 Google Pay。支付宝和微信支付稍后推出。",
  "fr-FR": "La carte bancaire, Apple Pay et Google Pay sont disponibles dès l'ouverture. Alipay et WeChat Pay suivront.",
  "es-ES": "En el lanzamiento se aceptan tarjeta, Apple Pay y Google Pay. Alipay y WeChat Pay llegarán más adelante.",
  "ja-JP": "オープン時はクレジットカード、Apple Pay、Google Payをご利用いただけます。AlipayとWeChat Payは今後対応予定です。",
}

const FULL_TEXT: Record<string, Record<Code, string>> = { terms: TERMS, privacy: PRIVACY, cookies: COOKIES }
const REVIEW = ["returns", "terms", "privacy", "cookies", "size-guide", "care"]

/**
 * Takes the "draft, not in force" banner off the public pages, replaces the one-paragraph terms, privacy and
 * cookie drafts with fuller working drafts, and flags the pages a person should still read as "needs review"
 * (a flag only staff see in the admin). Text staff have already edited (no banner left) is not replaced; only
 * the flag is set.
 */
export default async function pagesFinalText({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const content: any = container.resolve(CONTENT_MODULE)
  const translation: any = container.resolve(Modules.TRANSLATION)
  const pages = await content.listPages({})
  for (const page of pages) {
    const full = FULL_TEXT[page.handle]
    const rows = await translation.listTranslations({ reference_id: page.id })
    const update = async (code: Code, body: string | undefined, title?: string) => {
      if (code === "en") {
        const data: Record<string, string> = {}
        if (body !== undefined) data.body = body
        if (title !== undefined) data.title = title
        if (Object.keys(data).length) await content.updatePages({ id: page.id, ...data })
        return
      }
      const row = rows.find((r: any) => r.locale_code === code)
      if (!row) return
      await translation.updateTranslations({
        id: row.id,
        translations: { ...row.translations, ...(body !== undefined ? { body } : {}), ...(title !== undefined ? { title } : {}) },
      })
    }
    const current = (code: Code): string | undefined => (code === "en" ? page.body : rows.find((r: any) => r.locale_code === code)?.translations?.body)
    for (const code of CODE) {
      const text = current(code)
      if (typeof text !== "string") continue
      const hadBanner = DRAFT_LINE.test(text)
      let next = text.replace(DRAFT_LINE, "")
      if (hadBanner && full) next = full[code]
      if (page.handle === "faq") next = next.replace(OLD_PAYMENT[code], FAQ_PAYMENT[code])
      if (page.handle === "care" && hadBanner) await update(code, next, CARE_TITLE[code])
      else if (next !== text) await update(code, next)
    }
    if (REVIEW.includes(page.handle) && !page.needs_review) await content.updatePages({ id: page.id, needs_review: true })
  }
  await revalidateStorefront(["content"])
  logger.info("Policy pages: draft banners removed, review flags set")
}
