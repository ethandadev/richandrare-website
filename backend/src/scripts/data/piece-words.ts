/**
 * Words for building a piece's name and metal in every language until the store team writes their own.
 * A name is the collection plus the kind of piece ("Collector ring"). Collection names stay in English
 * where the house has no translated name for them, as on the English site.
 */
import fs from "fs"
import path from "path"

export type OtherLocale = "zh-HK" | "zh-CN" | "fr-FR" | "es-ES" | "ja-JP"
export const OTHER_LOCALES: OtherLocale[] = ["zh-HK", "zh-CN", "fr-FR", "es-ES", "ja-JP"]

export const NOUNS: Record<string, Record<OtherLocale, string>> = {
  ring: { "zh-HK": "戒指", "zh-CN": "戒指", "fr-FR": "Bague", "es-ES": "Anillo", "ja-JP": "リング" },
  earrings: { "zh-HK": "耳環", "zh-CN": "耳环", "fr-FR": "Boucles d'oreilles", "es-ES": "Pendientes", "ja-JP": "イヤリング" },
  necklace: { "zh-HK": "項鏈", "zh-CN": "项链", "fr-FR": "Collier", "es-ES": "Collar", "ja-JP": "ネックレス" },
  bracelet: { "zh-HK": "手鏈", "zh-CN": "手链", "fr-FR": "Bracelet", "es-ES": "Pulsera", "ja-JP": "ブレスレット" },
  bangle: { "zh-HK": "手鐲", "zh-CN": "手镯", "fr-FR": "Bracelet jonc", "es-ES": "Brazalete", "ja-JP": "バングル" },
  brooch: { "zh-HK": "胸針", "zh-CN": "胸针", "fr-FR": "Broche", "es-ES": "Broche", "ja-JP": "ブローチ" },
  pendant: { "zh-HK": "吊墜", "zh-CN": "吊坠", "fr-FR": "Pendentif", "es-ES": "Colgante", "ja-JP": "ペンダント" },
  charm: { "zh-HK": "吊飾", "zh-CN": "吊饰", "fr-FR": "Breloque", "es-ES": "Charm", "ja-JP": "チャーム" },
  piece: { "zh-HK": "飾品", "zh-CN": "饰品", "fr-FR": "Bijou", "es-ES": "Joya", "ja-JP": "ジュエリー" },
  "jewellery box": { "zh-HK": "首飾盒", "zh-CN": "首饰盒", "fr-FR": "Écrin à bijoux", "es-ES": "Joyero", "ja-JP": "ジュエリーボックス" },
  pouch: { "zh-HK": "拉鏈包", "zh-CN": "拉链包", "fr-FR": "Pochette", "es-ES": "Bolsa", "ja-JP": "ポーチ" },
}

export const METALS: Record<string, Record<OtherLocale, string>> = {
  "yellow gold": { "zh-HK": "黃色K金", "zh-CN": "黄色K金", "fr-FR": "or jaune", "es-ES": "oro amarillo", "ja-JP": "イエローゴールド" },
  "white gold": { "zh-HK": "白色K金", "zh-CN": "白色K金", "fr-FR": "or blanc", "es-ES": "oro blanco", "ja-JP": "ホワイトゴールド" },
  "rose gold": { "zh-HK": "玫瑰金", "zh-CN": "玫瑰金", "fr-FR": "or rose", "es-ES": "oro rosa", "ja-JP": "ピンクゴールド" },
  "18K yellow gold": { "zh-HK": "18K黃金", "zh-CN": "18K黄金", "fr-FR": "or jaune 18 carats", "es-ES": "oro amarillo de 18 quilates", "ja-JP": "18Kイエローゴールド" },
  "yellow and white gold": { "zh-HK": "黃色K金及白色K金", "zh-CN": "黄色K金及白色K金", "fr-FR": "or jaune et or blanc", "es-ES": "oro amarillo y oro blanco", "ja-JP": "イエローゴールド、ホワイトゴールド" },
  "white and rose gold": { "zh-HK": "白色K金及玫瑰金", "zh-CN": "白色K金及玫瑰金", "fr-FR": "or blanc et or rose", "es-ES": "oro blanco y oro rosa", "ja-JP": "ホワイトゴールド、ピンクゴールド" },
  "gold-tone hardware": { "zh-HK": "金色配件", "zh-CN": "金色配件", "fr-FR": "finitions dorées", "es-ES": "herrajes dorados", "ja-JP": "ゴールドカラー金具" },
}

/** "Collector ring" in another language: "Bague Collector", "收藏家系列戒指", "Collector リング". */
export function pieceTitle(locale: OtherLocale, noun: string, collection?: { title: string; tr: Partial<Record<string, string>> }): string | null {
  const word = NOUNS[noun.toLowerCase()]?.[locale]
  if (!word) return null
  if (!collection) return word
  const name = collection.tr[locale]
  if (locale === "zh-HK" || locale === "zh-CN") return name ? `${name}${word}` : `${collection.title} ${word}`
  if (locale === "ja-JP") return `${name ?? collection.title} ${word}`
  return `${word} ${name ?? collection.title}`
}

/** Draft translations of the public descriptions and stones lines, keyed by the English text, for staff to check. */
const DRAFTS: { descriptions: Record<string, Record<OtherLocale, string>>; stones: Record<string, Record<OtherLocale, string>> } =
  JSON.parse(fs.readFileSync(path.join(__dirname, "piece-text-tr.json"), "utf8"))

export function draftDescription(locale: OtherLocale, english: string | null | undefined): string | null {
  return (english && DRAFTS.descriptions[english]?.[locale]) || null
}
export function draftStones(locale: OtherLocale, english: string | null | undefined): string | null {
  return (english && DRAFTS.stones[english]?.[locale]) || null
}
