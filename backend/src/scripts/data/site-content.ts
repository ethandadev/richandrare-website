/**
 * Starting content for the website. Everything here is editable in the admin
 * afterwards; this file only fills an empty database.
 *
 * Translations marked machine-drafted (fr, es, ja) need a native speaker's
 * check before launch (plan: "Languages").
 */
type T = Partial<Record<"zh-HK" | "zh-CN" | "fr-FR" | "es-ES" | "ja-JP", string>>

export const CATEGORIES: { handle: string; name: string; rank: number; tr: T }[] = [
  { handle: "high-jewellery", name: "High Jewellery", rank: 0, tr: { "zh-HK": "高級珠寶", "zh-CN": "高级珠宝", "fr-FR": "Haute joaillerie", "es-ES": "Alta joyería", "ja-JP": "ハイジュエリー" } },
  { handle: "rings", name: "Rings", rank: 1, tr: { "zh-HK": "戒指", "zh-CN": "戒指", "fr-FR": "Bagues", "es-ES": "Anillos", "ja-JP": "リング" } },
  { handle: "necklace", name: "Necklace", rank: 2, tr: { "zh-HK": "項鏈", "zh-CN": "项链", "fr-FR": "Colliers", "es-ES": "Collares", "ja-JP": "ネックレス" } },
  { handle: "earrings", name: "Earrings", rank: 3, tr: { "zh-HK": "耳環", "zh-CN": "耳环", "fr-FR": "Boucles d'oreilles", "es-ES": "Pendientes", "ja-JP": "イヤリング" } },
  { handle: "bracelets", name: "Bracelets", rank: 4, tr: { "zh-HK": "手鏈", "zh-CN": "手链", "fr-FR": "Bracelets", "es-ES": "Pulseras", "ja-JP": "ブレスレット" } },
  { handle: "brooch", name: "Brooch", rank: 5, tr: { "zh-HK": "胸針", "zh-CN": "胸针", "fr-FR": "Broches", "es-ES": "Broches", "ja-JP": "ブローチ" } },
  { handle: "others", name: "Others", rank: 6, tr: { "zh-HK": "其他", "zh-CN": "其他", "fr-FR": "Autres", "es-ES": "Otros", "ja-JP": "その他" } },
]

/** Chinese names from the old site's banners. Black's Chinese name is unconfirmed, so it stays in English. */
export const COLLECTIONS: { handle: string; title: string; family: "rich" | "rare"; rank: number; tr: T; story: string }[] = [
  { handle: "alphabet", title: "Alphabet", family: "rich", rank: 4, tr: { "zh-HK": "字母系列", "zh-CN": "字母系列" }, story: "Gold letters and the RR monogram, for necklaces and bracelets that spell a name or a word." },
  { handle: "ancient", title: "Ancient", family: "rich", rank: 3, tr: { "zh-HK": "古幣系列", "zh-CN": "古币系列" }, story: "Gold settings around genuine antique coins, some paired with pearls and coloured stones." },
  { handle: "artisan", title: "Artisan", family: "rare", rank: 1, tr: { "zh-HK": "工匠系列", "zh-CN": "工匠系列" }, story: "Sculpted gold, such as the ginkgo-leaf earrings, made with Florentine goldsmith techniques." },
  { handle: "attitude", title: "Attitude", family: "rich", rank: 5, tr: { "zh-HK": "態度系列", "zh-CN": "态度系列" }, story: "Face motifs in gold with diamond halos: a grin, a wink, a kiss." },
  { handle: "black", title: "Black", family: "rare", rank: 2, tr: {}, story: "White gold with black enamel and onyx, including tiger and horse brooches." },
  { handle: "collector", title: "Collector", family: "rare", rank: 0, tr: { "zh-HK": "收藏家系列", "zh-CN": "收藏家系列" }, story: "High jewellery built around emerald, pink and green centre stones with heavy diamond work." },
  { handle: "festival", title: "Festival", family: "rich", rank: 6, tr: { "zh-HK": "美好時光系列", "zh-CN": "美好时光系列" }, story: "Gold charms and pendants: a rocking horse, a windmill, a globe and a small zoo of animals." },
  { handle: "magic-puzzle", title: "Magic Puzzle", family: "rich", rank: 7, tr: { "zh-HK": "奇幻拼圖系列", "zh-CN": "奇幻拼图系列" }, story: "Puzzle-piece links in yellow, white and rose gold that fit together in different ways." },
]

/**
 * Starting list of delivery countries. Ethan (30 Nov 2026): ship worldwide,
 * leave out sanctioned countries and war zones such as North Korea and Ukraine.
 * Staff can change the list in the admin (Settings > Regions).
 */
export const DELIVERY_COUNTRIES = [
  "hk", "mo", "cn", "tw", "jp", "kr", "sg", "my", "th", "ph", "id", "vn", "in",
  "ae", "sa", "qa", "kw", "bh", "om",
  "au", "nz",
  "us", "ca", "mx", "br",
  "gb", "ie", "fr", "de", "it", "es", "pt", "nl", "be", "lu", "ch", "at", "dk", "se", "no", "fi", "pl", "cz", "gr", "mc",
  "za",
]

export const SETTINGS: { key: string; label: string; value: string; tr: T; is_public?: boolean }[] = [
  {
    key: "tagline",
    label: "Tagline",
    value: "Your everyday fine jewellery",
    tr: {
      "zh-HK": "您的日常高級珠寶",
      "zh-CN": "您的日常高级珠宝",
      "fr-FR": "Vos bijoux précieux de tous les jours",
      "es-ES": "Tu joyería fina de cada día",
      "ja-JP": "毎日のファインジュエリー",
    },
  },
  { key: "cs_email", label: "Client service email", value: "cs@richandrare.com", tr: {} },
  { key: "cs_phone", label: "Client service phone", value: "+852 2827 7117", tr: {} },
  { key: "whatsapp", label: "WhatsApp number (leave empty to hide)", value: "", tr: {} },
  { key: "wechat", label: "WeChat ID (leave empty to hide)", value: "", tr: {} },
  { key: "instagram", label: "Instagram link (leave empty to hide)", value: "", tr: {} },
  {
    key: "duties_notice",
    label: "Import duties notice (product page, bag, checkout)",
    value: "Delivery is free. Import duties and taxes for deliveries outside Hong Kong are charged by your country when the parcel arrives and are paid by you.",
    tr: {
      "zh-HK": "免費送貨。寄往香港以外地區的訂單，當地海關可能於包裹到達時徵收進口關稅及稅項，費用由收件人支付。",
      "zh-CN": "免费配送。寄往香港以外地区的订单，当地海关可能在包裹到达时征收进口关税及税费，费用由收件人支付。",
      "fr-FR": "La livraison est offerte. Pour les livraisons hors de Hong Kong, les droits de douane et taxes d'importation sont perçus par votre pays à l'arrivée du colis et sont à votre charge.",
      "es-ES": "El envío es gratuito. Para entregas fuera de Hong Kong, los aranceles e impuestos de importación los cobra tu país cuando llega el paquete y corren a tu cargo.",
      "ja-JP": "配送料は無料です。香港以外へのお届けでは、輸入関税および税金が荷物の到着時にお客様の国で課され、お客様のご負担となります。",
    },
  },
  {
    key: "delivery_note",
    label: "Delivery note (short)",
    value: "Free insured delivery with signature, or collect at our Wyndham Street boutique.",
    tr: {
      "zh-HK": "免費投保速遞，簽收交付；亦可到雲咸街店舖自取。",
      "zh-CN": "免费投保快递，签收交付；也可到云咸街店铺自取。",
      "fr-FR": "Livraison assurée offerte, contre signature, ou retrait dans notre boutique de Wyndham Street.",
      "es-ES": "Envío asegurado gratuito con firma, o recogida en nuestra boutique de Wyndham Street.",
      "ja-JP": "署名受取の保険付き配送は無料です。ウィンダム・ストリートのブティックでの受け取りも可能です。",
    },
  },
  { key: "seller_name", label: "Seller on receipts and terms", value: "Beyond Diamond Limited", tr: {}, is_public: true },
]

export const BOUTIQUES = [
  {
    handle: "hong-kong",
    name: "Hong Kong boutique",
    address: "12 Wyndham Street, Central, Hong Kong",
    hours: "Monday to Sunday, 11:30 to 19:30",
    phone: "+852 2827 7117",
    contact_name: null,
    contact_phone: null,
    email: "cs@richandrare.com",
    map_url: "https://www.google.com/maps/search/?api=1&query=12+Wyndham+Street+Central+Hong+Kong",
    accepts_pickup: true,
    rank: 0,
    tr: {
      "zh-HK": { name: "香港店", address: "香港中環雲咸街12號", hours: "星期一至日 11:30 至 19:30" },
      "zh-CN": { name: "香港店", address: "香港中环云咸街12号", hours: "周一至周日 11:30 至 19:30" },
      "fr-FR": { name: "Boutique de Hong Kong", address: "12 Wyndham Street, Central, Hong Kong", hours: "Du lundi au dimanche, de 11 h 30 à 19 h 30" },
      "es-ES": { name: "Boutique de Hong Kong", address: "12 Wyndham Street, Central, Hong Kong", hours: "De lunes a domingo, de 11:30 a 19:30" },
      "ja-JP": { name: "香港ブティック", address: "香港 セントラル ウィンダム・ストリート12番地", hours: "月曜日から日曜日 11:30〜19:30" },
    },
  },
  {
    handle: "shanghai",
    name: "Shanghai boutique",
    address: "RichandRare Mansion, Building 1, Lane 336, West Jianguo Road, Xuhui, Shanghai",
    hours: "Monday to Sunday, 11:30 to 19:30",
    phone: null,
    contact_name: "Zhao Bingqing",
    contact_phone: "+86 184 2015 7035",
    email: null,
    map_url: "https://www.google.com/maps/search/?api=1&query=Lane+336+West+Jianguo+Road+Xuhui+Shanghai",
    accepts_pickup: false,
    rank: 1,
    tr: {
      "zh-HK": { name: "上海店", address: "上海市徐匯區建國西路336弄1號樓 RichandRare Mansion", hours: "星期一至日 11:30 至 19:30", contact_name: "趙冰清" },
      "zh-CN": { name: "上海店", address: "上海市徐汇区建国西路336弄1号楼 RichandRare Mansion", hours: "周一至周日 11:30 至 19:30", contact_name: "赵冰清" },
      "fr-FR": { name: "Boutique de Shanghai", hours: "Du lundi au dimanche, de 11 h 30 à 19 h 30" },
      "es-ES": { name: "Boutique de Shanghái", hours: "De lunes a domingo, de 11:30 a 19:30" },
      "ja-JP": { name: "上海ブティック", address: "上海市徐匯区建国西路336弄1号楼 RichandRare Mansion", hours: "月曜日から日曜日 11:30〜19:30", contact_name: "趙冰清" },
    },
  },
]

/** Publications from the old site's Awards and media page, June 2022 to October 2023. */
export const PRESS = [
  "Corriere Adriatico", "Harper's Bazaar", "ELLE", "Vogue", "Cosmopolitan", "Marie Claire",
  "Dreams", "Sing Tao", "JNA", "Wen Wei Po", "Hong Kong Economic Times", "Luxurious Magazine",
  "CAVALIERI e CAVALLI", "Overjewels", "Artron",
]

const DRAFT = "_This page is a draft and is waiting for review. It is not yet in force._\n\n"

export const PAGES: { handle: string; title: string; body: string; footer_group: "service" | "house" | "legal" | "none"; rank: number; published?: boolean }[] = [
  {
    handle: "about",
    title: "About Rich & Rare",
    footer_group: "house",
    rank: 0,
    published: true,
    body: `Elsa Zhao founded Rich & Rare in 2014 as a fine jewellery studio in Central, Hong Kong.

The collections fall into two families. Rare is the high jewellery: Collector, Artisan and Black. Rich is jewellery for every day: Ancient, Attitude, Magic Puzzle, Alphabet and Festival.

## Along the way

- 2014: the studio opens in Central, Hong Kong
- 2017: a boutique opens in Shanghai
- 2018: a boutique opens in Hong Kong
- 2021: the first online shop
- 2023: Rich & Rare pieces are shown at the Florence Biennale

Today the boutiques are at 12 Wyndham Street in Central and on West Jianguo Road in Shanghai.`,
  },
  {
    handle: "delivery",
    title: "Delivery and import duties",
    footer_group: "service",
    rank: 0,
    published: true,
    body: `## Delivery is free

Every order travels by insured courier and needs a signature on arrival. You can also collect your order at our boutique at 12 Wyndham Street, Central, Hong Kong.

Pieces in stock leave Hong Kong once your payment has cleared. Pieces made to order show their lead time on the product page and in your bag, and we email you when your piece is on its way.

## Import duties and taxes

Orders delivered outside Hong Kong may be charged import duties and taxes by the destination country. These are not included in our prices and are paid by you when the parcel arrives. The amount depends on your country's rules and the value of the order.

## Where we deliver

We deliver to the countries listed at checkout. If your country is not listed, contact cs@richandrare.com.`,
  },
  {
    handle: "returns",
    title: "Returns and refunds",
    footer_group: "service",
    rank: 1,
    published: true,
    body: DRAFT + `Our returns policy is being finalised. Until it is published here, please write to cs@richandrare.com before sending a piece back, and we will tell you what to do.`,
  },
  {
    handle: "care",
    title: "Care and warranty",
    footer_group: "service",
    rank: 2,
    published: true,
    body: DRAFT + `Keep each piece in its Rich & Rare box or pouch, away from other jewellery. Put jewellery on after perfume and cream, and take it off before swimming or sport. Clean gold with a soft dry cloth.

Our boutiques can check and clean your pieces. Write to cs@richandrare.com to arrange it.`,
  },
  {
    handle: "size-guide",
    title: "Ring size guide",
    footer_group: "service",
    rank: 3,
    published: true,
    body: DRAFT + `If you are not sure of your size, book an appointment at one of our boutiques and we will measure your finger, or write to cs@richandrare.com and we will send you a ring sizer.`,
  },
  {
    handle: "faq",
    title: "Questions",
    footer_group: "service",
    rank: 4,
    published: true,
    body: DRAFT + `## Which currency will I pay in?

Prices are in Hong Kong dollars (HKD), and your card is charged in HKD. Your bank may convert the amount to your own currency.

## Can I pay with Alipay or WeChat Pay?

Card, Apple Pay and Google Pay are available at launch. Alipay and WeChat Pay will follow.

## Can I see a piece before I buy?

Yes. Book an appointment at our Hong Kong or Shanghai boutique, or a video call if you are abroad.`,
  },
  {
    handle: "terms",
    title: "Terms of sale",
    footer_group: "legal",
    rank: 0,
    published: true,
    body: DRAFT + `The seller is Beyond Diamond Limited, a company registered in Hong Kong, trading as Rich & Rare.

Prices are in Hong Kong dollars. Delivery is free. Import duties and taxes outside Hong Kong are paid by the buyer. The full terms will be published here after legal review.`,
  },
  {
    handle: "privacy",
    title: "Privacy policy",
    footer_group: "legal",
    rank: 1,
    published: true,
    body: DRAFT + `Beyond Diamond Limited collects the personal data you give us when you order, create an account or ask for an appointment: your name, email, phone number and delivery address. We use it to process your order and answer your requests. Card details are handled by Stripe and never reach our servers.

We do not send you marketing emails unless you tick the box yourself. To see, correct or delete your data, write to cs@richandrare.com. The full policy and personal information collection statement will be published here after legal review.`,
  },
  {
    handle: "cookies",
    title: "Cookie notice",
    footer_group: "legal",
    rank: 2,
    published: true,
    body: DRAFT + `We use cookies that the shop needs to work: your bag, your language and your sign-in. We do not use advertising cookies. Analytics stay off unless you agree to them.`,
  },
]
