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
  { key: "gifts_band_title", label: "Gifts band heading", value: "Gifts for the season",
    tr: { "zh-hk": "季節禮物", "zh-cn": "节日礼物", fr: "Des cadeaux pour la saison", es: "Regalos para la temporada", ja: "季節のギフト" } },
  { key: "gifts_band_text", label: "Gifts band line under the heading", value: "Find a piece for someone you love.",
    tr: { "zh-hk": "為你所愛的人，挑選一件珠寶。", "zh-cn": "为你所爱的人，挑选一件珠宝。", fr: "Trouvez une pièce pour quelqu'un que vous aimez.", es: "Encuentra una pieza para alguien a quien quieres.", ja: "大切な人へ贈る一点を見つけてください。" } },
  { key: "gifts_band_link_label", label: "Gifts band link text (leave empty to hide the link)", value: "Discover the pieces",
    tr: { "zh-hk": "探索作品", "zh-cn": "探索作品", fr: "Découvrir les pièces", es: "Descubrir las piezas", ja: "作品を見る" } },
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
