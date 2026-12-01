import type { Locale } from "./i18n"
import type { Product } from "./types"

/**
 * Words a customer may type in their own language, each tied to the English word the catalogue uses.
 * A query word found here matches a piece when the English word is in the piece's English text or
 * one of the listed words is in its text in the page language.
 */
const TERMS: { en: string; words: Partial<Record<Locale, string[]>> }[] = [
  { en: "ring", words: { "zh-hk": ["戒指", "指環"], "zh-cn": ["戒指", "指环"], ja: ["リング", "指輪", "指環"], fr: ["bague", "anneau"], es: ["anillo", "sortija"] } },
  { en: "earring", words: { "zh-hk": ["耳環", "耳釘", "耳墜"], "zh-cn": ["耳环", "耳钉", "耳坠"], ja: ["イヤリング", "ピアス"], fr: ["boucle", "boucles", "oreille", "oreilles", "d'oreilles"], es: ["pendiente", "arete", "aretes"] } },
  { en: "necklace", words: { "zh-hk": ["項鏈", "項鍊", "頸鏈"], "zh-cn": ["项链"], ja: ["ネックレス"], fr: ["collier"], es: ["collar"] } },
  { en: "bracelet", words: { "zh-hk": ["手鏈", "手鍊"], "zh-cn": ["手链"], ja: ["ブレスレット"], fr: ["bracelet"], es: ["pulsera"] } },
  { en: "bangle", words: { "zh-hk": ["手鐲", "手鈪"], "zh-cn": ["手镯"], ja: ["バングル"], fr: ["jonc"], es: ["brazalete"] } },
  { en: "brooch", words: { "zh-hk": ["胸針"], "zh-cn": ["胸针"], ja: ["ブローチ"], fr: ["broche"], es: ["broche", "prendedor"] } },
  { en: "pendant", words: { "zh-hk": ["吊墜", "吊咀"], "zh-cn": ["吊坠"], ja: ["ペンダント"], fr: ["pendentif"], es: ["colgante", "dije"] } },
  { en: "charm", words: { "zh-hk": ["吊飾"], "zh-cn": ["吊饰"], ja: ["チャーム"], fr: ["breloque", "charm"], es: ["charm"] } },
  { en: "box", words: { "zh-hk": ["首飾盒", "珠寶盒", "盒"], "zh-cn": ["首饰盒", "珠宝盒", "盒"], ja: ["ボックス", "ケース"], fr: ["écrin", "boîte"], es: ["joyero", "caja", "estuche"] } },
  { en: "emerald", words: { "zh-hk": ["祖母綠"], "zh-cn": ["祖母绿"], ja: ["エメラルド"], fr: ["émeraude"], es: ["esmeralda"] } },
  { en: "coin", words: { "zh-hk": ["古幣", "錢幣", "硬幣", "銀幣", "金幣"], "zh-cn": ["古币", "钱币", "硬币", "银币", "金币"], ja: ["コイン", "古銭", "硬貨"], fr: ["pièce", "pièces", "monnaie"], es: ["moneda"] } },
  { en: "diamond", words: { "zh-hk": ["鑽石", "鑽"], "zh-cn": ["钻石", "钻"], ja: ["ダイヤモンド", "ダイヤ"], fr: ["diamant"], es: ["diamante", "brillante"] } },
  { en: "pearl", words: { "zh-hk": ["珍珠"], "zh-cn": ["珍珠"], ja: ["パール", "真珠"], fr: ["perle"], es: ["perla"] } },
  { en: "ruby", words: { "zh-hk": ["紅寶石"], "zh-cn": ["红宝石"], ja: ["ルビー"], fr: ["rubis"], es: ["rubí"] } },
  { en: "sapphire", words: { "zh-hk": ["藍寶石"], "zh-cn": ["蓝宝石"], ja: ["サファイア"], fr: ["saphir"], es: ["zafiro"] } },
  { en: "opal", words: { "zh-hk": ["歐泊", "蛋白石"], "zh-cn": ["欧泊", "蛋白石"], ja: ["オパール"], fr: ["opale"], es: ["ópalo"] } },
  { en: "onyx", words: { "zh-hk": ["縞瑪瑙", "黑瑪瑙"], "zh-cn": ["缟玛瑙", "黑玛瑙"], ja: ["オニキス"], fr: ["onyx"], es: ["ónix", "ónice"] } },
  { en: "enamel", words: { "zh-hk": ["琺瑯", "搪瓷"], "zh-cn": ["珐琅", "搪瓷"], ja: ["エナメル", "七宝"], fr: ["émail"], es: ["esmalte"] } },
  { en: "topaz", words: { "zh-hk": ["托帕石"], "zh-cn": ["托帕石"], ja: ["トパーズ"], fr: ["topaze"], es: ["topacio"] } },
  { en: "gold", words: { "zh-hk": ["金", "K金"], "zh-cn": ["金", "K金"], ja: ["ゴールド", "金"], fr: ["or"], es: ["oro"] } },
  { en: "yellow", words: { "zh-hk": ["黃金", "黃色"], "zh-cn": ["黄金", "黄色"], ja: ["イエロー"], fr: ["jaune"], es: ["amarillo"] } },
  { en: "white", words: { "zh-hk": ["白金", "白色"], "zh-cn": ["白金", "白色"], ja: ["ホワイト"], fr: ["blanc"], es: ["blanco"] } },
  { en: "rose", words: { "zh-hk": ["玫瑰"], "zh-cn": ["玫瑰"], ja: ["ローズ", "ピンクゴールド", "バラ"], fr: ["rose"], es: ["rosa"] } },
  { en: "green", words: { "zh-hk": ["綠"], "zh-cn": ["绿"], ja: ["グリーン", "緑"], fr: ["vert", "verte"], es: ["verde"] } },
  { en: "blue", words: { "zh-hk": ["藍"], "zh-cn": ["蓝"], ja: ["ブルー", "青"], fr: ["bleu", "bleue"], es: ["azul"] } },
  { en: "red", words: { "zh-hk": ["紅"], "zh-cn": ["红"], ja: ["レッド", "赤"], fr: ["rouge"], es: ["rojo", "roja"] } },
  { en: "pink", words: { "zh-hk": ["粉紅"], "zh-cn": ["粉红"], ja: ["ピンク"], fr: ["rose"], es: ["rosa"] } },
  { en: "black", words: { "zh-hk": ["黑"], "zh-cn": ["黑"], ja: ["ブラック", "黒"], fr: ["noir", "noire"], es: ["negro", "negra"] } },
  { en: "letter", words: { "zh-hk": ["字母"], "zh-cn": ["字母"], ja: ["アルファベット", "文字"], fr: ["lettre", "lettres"], es: ["letra", "letras"] } },
  { en: "puzzle", words: { "zh-hk": ["拼圖"], "zh-cn": ["拼图"], ja: ["パズル"], fr: ["puzzle"], es: ["puzle", "rompecabezas"] } },
  { en: "dragon", words: { "zh-hk": ["龍"], "zh-cn": ["龙"], ja: ["ドラゴン", "龍", "竜"], fr: ["dragon"], es: ["dragón"] } },
  { en: "lion", words: { "zh-hk": ["獅子", "獅"], "zh-cn": ["狮子", "狮"], ja: ["ライオン", "獅子"], fr: ["lion"], es: ["león"] } },
  { en: "rabbit", words: { "zh-hk": ["兔"], "zh-cn": ["兔"], ja: ["うさぎ", "ウサギ", "兎"], fr: ["lapin"], es: ["conejo"] } },
  { en: "dog", words: { "zh-hk": ["狗", "犬"], "zh-cn": ["狗", "犬"], ja: ["犬", "ドッグ"], fr: ["chien"], es: ["perro"] } },
  { en: "flower", words: { "zh-hk": ["花"], "zh-cn": ["花"], ja: ["フラワー", "花"], fr: ["fleur", "fleurs"], es: ["flor", "flores"] } },
  { en: "heart", words: { "zh-hk": ["心形", "心"], "zh-cn": ["心形", "心"], ja: ["ハート"], fr: ["cœur", "coeur"], es: ["corazón"] } },
]

/** Lower case, full-width folded, accents removed: "Émeraude" and "emeraude" are the same word. */
export function fold(s: string): string {
  return s.normalize("NFKC").toLowerCase().normalize("NFD").replace(/\p{M}+/gu, "").replace(/[’`]/g, "'")
}

const LATIN = /^[\p{Script=Latin}\p{N}'-]+$/u
const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")

/** Every known word in Chinese or Japanese, to tell リング (ring) apart from the リング inside イヤリング (earrings). */
const CJK_WORDS = [...new Set(TERMS.flatMap((t) => Object.values(t.words).flat()).map(fold).filter((w) => !LATIN.test(w)))]

/** Whole-word test that lets a plural through: "ring" finds "rings" but not "earrings". */
function hasWord(text: string, word: string): boolean {
  if (!LATIN.test(word)) {
    // Chinese and Japanese have no spaces between words, so look for the word outside any longer known word that holds it.
    let t = text
    for (const longer of CJK_WORDS) if (longer.length > word.length && longer.includes(word)) t = t.split(longer).join(" ")
    return t.includes(word)
  }
  const stem = word.replace(/(es|s)$/u, "")
  const base = stem.length >= 3 ? stem : word
  return new RegExp(`(?<![\\p{L}\\p{N}])${escapeRe(base)}(s|es)?(?![\\p{L}\\p{N}])`, "u").test(text)
}

type Need = { en?: string; local: string[] }

/** Splits a query into what each result must contain. Chinese and Japanese queries are read for known words first. */
function needs(q: string, locale: Locale): Need[] {
  const table = TERMS.flatMap((t) => (t.words[locale] ?? []).map((w) => ({ w: fold(w), en: t.en })))
  const synonymsOf = (en: string) => table.filter((x) => x.en === en).map((x) => x.w)
  const out: Need[] = []
  for (const raw of fold(q).split(/[\s,、，。・/]+/u).filter(Boolean)) {
    if (LATIN.test(raw)) {
      const hit = table.find((x) => x.w === raw || x.w.replace(/s$/, "") === raw.replace(/s$/, ""))
      const en = hit?.en ?? TERMS.find((t) => hasWord(t.en, raw) || hasWord(raw, t.en))?.en
      out.push(en ? { en, local: [raw, ...synonymsOf(en)] } : { local: [raw] })
      continue
    }
    // Longest known words first, so 祖母綠戒指 reads as 祖母綠 + 戒指 and 黃金 is not read as 金.
    let rest = raw
    for (const x of [...table].sort((a, b) => b.w.length - a.w.length)) {
      if (!LATIN.test(x.w) && rest.includes(x.w)) {
        if (!out.some((n) => n.en === x.en)) out.push({ en: x.en, local: synonymsOf(x.en) })
        rest = rest.split(x.w).join(" ")
      }
    }
    for (const left of rest.split(/\s+/u).filter(Boolean)) out.push({ local: [left] })
  }
  return out
}

type Texts = { names: string; other: string }

/** The text a piece is searched on, in one language: its name, collection and categories first, then the rest. */
export function textsOf(p: Product): Texts {
  return {
    names: fold([p.title, p.collection?.title ?? "", ...(p.categories ?? []).map((c) => c.name)].join(" \n ")),
    other: fold([p.description ?? "", p.piece?.metal ?? "", p.piece?.stones ?? "", p.piece?.item_number ?? "", p.handle].join(" \n ")),
  }
}

/**
 * Pieces for a query, best first: those whose name, collection or category holds every word, then those
 * that hold them anywhere. Each word may match the page language or the English catalogue.
 */
export function search(q: string, locale: Locale, local: Product[], english: Map<string, Product>): Product[] {
  const want = needs(q, locale)
  if (!want.length) return []
  const scored: { p: Product; tier: number; i: number }[] = []
  local.forEach((p, i) => {
    const here = textsOf(p)
    const en = english.get(p.id)
    const there = en ? textsOf(en) : { names: "", other: "" }
    let tier = 0
    for (const n of want) {
      // A known word is looked for in the page language and as its English word ("pièce" means coin, so it
      // must not find "puzzle piece"); any other word is looked for in both languages as typed.
      const enWords = n.en ? [n.en] : n.local
      const inNames = n.local.some((w) => hasWord(here.names, w)) || enWords.some((w) => hasWord(there.names, w))
      if (inNames) continue
      const inOther = n.local.some((w) => hasWord(here.other, w)) || enWords.some((w) => hasWord(there.other, w))
      if (!inOther) return
      tier = 1
    }
    scored.push({ p, tier, i })
  })
  return scored.sort((a, b) => a.tier - b.tier || a.i - b.i).map((x) => x.p)
}
