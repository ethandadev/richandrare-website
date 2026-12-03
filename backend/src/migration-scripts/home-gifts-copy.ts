import type { ExecArgs } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"
import { CONTENT_MODULE } from "../modules/content"
import { revalidateStorefront } from "../lib/revalidate"

type Tr = Record<string, string>
type Wanted = { key: string; label: string; value: string; tr?: Tr }

/**
 * Words under the gifts band (heading, one line, link) in six languages, and the settings for a second
 * seasonal block, a picture of a piece on a gift box, that stays off until a picture is uploaded.
 * The other languages are machine drafts for staff to review. Settings that already exist are left alone.
 */
const WANTED: Wanted[] = [
  { key: "gifts_band_title", label: "Gifts band heading", value: "Something for you",
    tr: { "zh-hk": "送給你的心意", "zh-cn": "送给你的心意", fr: "Quelque chose pour vous", es: "Algo para ti", ja: "あなたへ" } },
  { key: "gifts_band_text", label: "Gifts band line under the heading", value: "The cubs have found a few pieces worth giving.",
    tr: { "zh-hk": "小老虎找到了幾件值得送出的珠寶。", "zh-cn": "小老虎找到了几件值得送出的珠宝。", fr: "Les petits tigres ont trouvé quelques pièces qui méritent d'être offertes.", es: "Los cachorros han encontrado algunas piezas que merece la pena regalar.", ja: "子トラたちが、贈りたくなる作品をいくつか見つけました。" } },
  { key: "gifts_band_link_label", label: "Gifts band link text (leave empty to hide the link)", value: "See the pieces",
    tr: { "zh-hk": "查看作品", "zh-cn": "查看作品", fr: "Voir les pièces", es: "Ver las piezas", ja: "作品を見る" } },
  { key: "gifts_band_link", label: "Gifts band link address (a page on this site, like /jewellery)", value: "/jewellery" },
  { key: "piece_box", label: "Piece on a gift box block (on or off, also needs a picture)", value: "off" },
  { key: "piece_box_image", label: "Piece on a gift box picture (4:5, 1080 x 1350)", value: "" },
  { key: "piece_box_title", label: "Piece on a gift box heading", value: "" },
  { key: "piece_box_text", label: "Piece on a gift box line under the heading", value: "" },
  { key: "piece_box_link_label", label: "Piece on a gift box link text (leave empty to hide the link)", value: "" },
  { key: "piece_box_link", label: "Piece on a gift box link address (a page on this site, like /jewellery)", value: "/jewellery" },
]

export default async function homeGiftsCopy({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const content: any = container.resolve(CONTENT_MODULE)
  const translation: any = container.resolve(Modules.TRANSLATION)
  let added = 0
  for (const w of WANTED) {
    const [exists] = await content.listSiteSettings({ key: w.key })
    if (exists) continue
    const [row] = await content.createSiteSettings([{ key: w.key, label: w.label, value: w.value, is_public: true }])
    const rows = Object.entries(w.tr ?? {}).map(([locale_code, value]) => ({ reference: "site_setting", reference_id: row.id, locale_code, translations: { value } }))
    if (rows.length) await translation.createTranslations(rows)
    added++
  }
  await revalidateStorefront(["content"])
  logger.info(`Gifts copy: ${added} setting(s) added`)
}
