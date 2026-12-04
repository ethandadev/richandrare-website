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

/**
 * Chinese names from the old site's banners. Black's Chinese name is unconfirmed, so it stays in English.
 * story_tr holds the collection story in the other languages.
 */
export const COLLECTIONS: { handle: string; title: string; family: "rich" | "rare"; rank: number; tr: T; story: string; story_tr: T }[] = [
  {
    handle: "alphabet", title: "Alphabet", family: "rich", rank: 4, tr: { "zh-HK": "字母系列", "zh-CN": "字母系列" },
    story: "Gold letters and the RR monogram, for necklaces and bracelets that spell a name or a word.",
    story_tr: {
      "zh-HK": "以黃金字母及 RR 字母組合標誌，製成可拼出名字或字詞的項鏈及手鏈。",
      "zh-CN": "以黄金字母及 RR 字母组合标志，制成可拼出名字或词语的项链及手链。",
      "fr-FR": "Des lettres en or et le monogramme RR, pour des colliers et bracelets qui écrivent un prénom ou un mot.",
      "es-ES": "Letras de oro y el monograma RR, para collares y pulseras que forman un nombre o una palabra.",
      "ja-JP": "ゴールドのアルファベットとRRモノグラム。名前や言葉を綴るネックレスとブレスレット。",
    },
  },
  {
    handle: "ancient", title: "Ancient", family: "rich", rank: 3, tr: { "zh-HK": "古幣系列", "zh-CN": "古币系列" },
    story: "Gold settings around genuine antique coins, some paired with pearls and coloured stones.",
    story_tr: {
      "zh-HK": "以黃金鑲嵌真正的古錢幣，部分配以珍珠及彩色寶石。",
      "zh-CN": "以黄金镶嵌真正的古钱币，部分搭配珍珠及彩色宝石。",
      "fr-FR": "Des montures en or autour d'authentiques pièces de monnaie anciennes, parfois associées à des perles et des pierres de couleur.",
      "es-ES": "Monturas de oro alrededor de monedas antiguas auténticas, algunas con perlas y piedras de color.",
      "ja-JP": "本物のアンティークコインをゴールドでセッティング。パールやカラーストーンを合わせたものもあります。",
    },
  },
  {
    handle: "artisan", title: "Artisan", family: "rare", rank: 1, tr: { "zh-HK": "工匠系列", "zh-CN": "工匠系列" },
    story: "Sculpted gold, such as the ginkgo-leaf earrings, made with Florentine goldsmith techniques.",
    story_tr: {
      "zh-HK": "以佛羅倫斯金匠工藝製作的雕塑黃金作品，例如銀杏葉耳環。",
      "zh-CN": "以佛罗伦萨金匠工艺制作的雕塑黄金作品，例如银杏叶耳环。",
      "fr-FR": "De l'or sculpté, comme les boucles d'oreilles feuille de ginkgo, travaillé selon les techniques des orfèvres florentins.",
      "es-ES": "Oro esculpido, como los pendientes de hoja de ginkgo, trabajado con técnicas de orfebrería florentina.",
      "ja-JP": "イチョウの葉のイヤリングなど、フィレンツェの金細工の技法で仕上げた彫刻的なゴールド。",
    },
  },
  {
    handle: "attitude", title: "Attitude", family: "rich", rank: 5, tr: { "zh-HK": "態度系列", "zh-CN": "态度系列" },
    story: "Face motifs in gold with diamond halos: a grin, a wink, a kiss.",
    story_tr: {
      "zh-HK": "黃金臉孔圖案配以鑽石光環：咧嘴一笑、眨眼、一個吻。",
      "zh-CN": "黄金脸孔图案配以钻石光环：咧嘴一笑、眨眼、一个吻。",
      "fr-FR": "Des visages en or auréolés de diamants\u00a0: un sourire, un clin d'œil, un baiser.",
      "es-ES": "Rostros de oro con halos de diamantes: una sonrisa, un guiño, un beso.",
      "ja-JP": "ダイヤモンドのヘイローを添えたゴールドの顔のモチーフ。笑顔、ウインク、キス。",
    },
  },
  {
    handle: "black", title: "Black", family: "rare", rank: 2, tr: {},
    story: "White gold with black enamel and onyx, including tiger and horse brooches.",
    story_tr: {
      "zh-HK": "白金配黑色琺瑯及縞瑪瑙，包括老虎及駿馬胸針。",
      "zh-CN": "白色K金配黑色珐琅及缟玛瑙，包括老虎及骏马胸针。",
      "fr-FR": "De l'or blanc avec émail noir et onyx, dont des broches tigre et cheval.",
      "es-ES": "Oro blanco con esmalte negro y ónix, con broches de tigre y de caballo.",
      "ja-JP": "ブラックエナメルとオニキスを合わせたホワイトゴールド。トラや馬のブローチもあります。",
    },
  },
  {
    handle: "collector", title: "Collector", family: "rare", rank: 0, tr: { "zh-HK": "收藏家系列", "zh-CN": "收藏家系列" },
    story: "High jewellery built around emerald, pink and green centre stones with heavy diamond work.",
    story_tr: {
      "zh-HK": "以祖母綠、粉紅色及綠色主石為中心，配以大量鑽石的高級珠寶。",
      "zh-CN": "以祖母绿、粉色及绿色主石为中心，配以大量钻石的高级珠宝。",
      "fr-FR": "La haute joaillerie autour de pierres de centre émeraude, roses et vertes, rehaussées de nombreux diamants.",
      "es-ES": "Alta joyería en torno a piedras centrales de esmeralda, rosas y verdes, con abundante trabajo de diamantes.",
      "ja-JP": "エメラルド、ピンク、グリーンのセンターストーンを中心に、ダイヤモンドをふんだんにあしらったハイジュエリー。",
    },
  },
  {
    handle: "festival", title: "Festival", family: "rich", rank: 6, tr: { "zh-HK": "美好時光系列", "zh-CN": "美好时光系列" },
    story: "Gold charms and pendants: a rocking horse, a windmill, a globe and a small zoo of animals.",
    story_tr: {
      "zh-HK": "黃金吊飾及吊墜：搖搖木馬、風車、地球儀，還有一群小動物。",
      "zh-CN": "黄金挂饰及吊坠：摇摇木马、风车、地球仪，还有一群小动物。",
      "fr-FR": "Des breloques et pendentifs en or\u00a0: un cheval à bascule, un moulin à vent, un globe et une petite ménagerie.",
      "es-ES": "Colgantes y charms de oro: un caballito balancín, un molino, un globo terráqueo y un pequeño zoo de animales.",
      "ja-JP": "ゴールドのチャームとペンダント。木馬、風車、地球儀、そして小さな動物たち。",
    },
  },
  {
    handle: "magic-puzzle", title: "Magic Puzzle", family: "rich", rank: 7, tr: { "zh-HK": "奇幻拼圖系列", "zh-CN": "奇幻拼图系列" },
    story: "Puzzle-piece links in yellow, white and rose gold that fit together in different ways.",
    story_tr: {
      "zh-HK": "黃金、白金及玫瑰金的拼圖鏈節，可以不同方式組合。",
      "zh-CN": "黄金、白色K金及玫瑰金的拼图链节，可以不同方式组合。",
      "fr-FR": "Des maillons en forme de pièces de puzzle en or jaune, blanc et rose, qui s'assemblent de différentes façons.",
      "es-ES": "Eslabones en forma de pieza de puzle en oro amarillo, blanco y rosa que encajan de distintas maneras.",
      "ja-JP": "イエロー、ホワイト、ローズゴールドのパズルピースのリンク。さまざまな組み合わせが楽しめます。",
    },
  },
]

/**
 * Starting list of delivery countries. Ethan (30 Nov 2026): ship worldwide,
 * leave out sanctioned countries and war zones such as North Korea and Ukraine.
 * Staff can change the list in the admin (Settings > Regions).
 */
/** Alt text for the home picture: two tiger cubs resting by a Christmas tree and a fire, painted in watercolour, with open blue gift boxes. */
export const HERO_ALT: Record<"en" | keyof T, string> = {
  en: "Watercolour winter night: two tiger cubs rest in the snow beside a lit Christmas tree, a fire and open blue gift boxes",
  "zh-HK": "水彩冬夜：兩隻小老虎伏在雪地上，旁邊是亮着燈的聖誕樹、篝火和打開的藍色禮盒",
  "zh-CN": "水彩冬夜：两只小老虎伏在雪地上，旁边是亮着灯的圣诞树、篝火和打开的蓝色礼盒",
  "fr-FR": "Nuit d'hiver à l'aquarelle : deux bébés tigres se reposent dans la neige près d'un sapin illuminé, d'un feu et de coffrets bleus ouverts",
  "es-ES": "Noche de invierno en acuarela: dos cachorros de tigre descansan en la nieve junto a un árbol de Navidad iluminado, una hoguera y cajas azules abiertas",
  "ja-JP": "水彩で描いた冬の夜。灯りのともるクリスマスツリー、焚き火、開いた青いギフトボックスのそばで雪の上に休む2頭の子トラ",
}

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
  { key: "hero_snow", label: "Snow on home picture (on or off)", value: "on", tr: {} },
  { key: "cs_email", label: "Client service email", value: "cs@richandrare.com", tr: {} },
  { key: "cs_phone", label: "Client service phone", value: "+852 2827 7117", tr: {} },
  { key: "whatsapp", label: "WhatsApp number (leave empty to hide)", value: "", tr: {} },
  { key: "wechat", label: "WeChat ID (leave empty to hide)", value: "", tr: {} },
  { key: "instagram", label: "Instagram link (leave empty to hide)", value: "https://www.instagram.com/richandrare_jewellery", tr: {} },
  { key: "taobao", label: "Taobao store link (leave empty to hide)", value: "https://shop518267020.taobao.com", tr: {} },
  { key: "youtube", label: "YouTube link (leave empty to hide)", value: "https://www.youtube.com/@RichandRareJewellery/", tr: {} },
  { key: "facebook", label: "Facebook link (leave empty to hide)", value: "https://www.facebook.com/richandrarejewellery/", tr: {} },
  { key: "xiaohongshu", label: "Xiaohongshu link (leave empty to hide)", value: "https://xhslink.cn/o/7YQUDBO383c", tr: {} },
  {
    key: "duties_notice",
    label: "Import duties notice (product page, bag, checkout)",
    value: "Deliveries outside Hong Kong may be charged import duties and taxes by your country when the parcel arrives. These are paid by you.",
    tr: {
      "zh-HK": "寄往香港以外地區的訂單，當地海關可能於包裹到達時徵收進口關稅及稅項，費用由收件人支付。",
      "zh-CN": "寄往香港以外地区的订单，当地海关可能在包裹到达时征收进口关税及税费，费用由收件人支付。",
      "fr-FR": "Pour les livraisons hors de Hong Kong, des droits de douane et taxes d'importation peuvent être perçus par votre pays à l'arrivée du colis. Ils sont à votre charge.",
      "es-ES": "En las entregas fuera de Hong Kong, tu país puede cobrar aranceles e impuestos de importación cuando llega el paquete. Corren a tu cargo.",
      "ja-JP": "香港以外へのお届けでは、荷物の到着時にお客様の国で輸入関税および税金が課される場合があります。これらはお客様のご負担となります。",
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
  { key: "business_registration_no", label: "Hong Kong business registration number (shown in the footer; leave empty to hide)", value: "", tr: {}, is_public: true },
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
    // WGS84. Hong Kong Government Address Lookup Service (als.gov.hk), 12 Wyndham Street (Hang Shun Building).
    latitude: 22.28091,
    longitude: 114.15638,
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
    contact_name: null,
    contact_phone: "+86 184 2015 7035",
    email: null,
    map_url: "https://www.google.com/maps/search/?api=1&query=Lane+336+West+Jianguo+Road+Xuhui+Shanghai",
    // WGS84, estimated: the neighbouring No. 326-328 converted from GCJ-02, then nudged to the
    // lane 336 entrance. Not surveyed; staff can correct it in the admin.
    latitude: 31.20692,
    longitude: 121.45281,
    accepts_pickup: false,
    rank: 1,
    tr: {
      "zh-HK": { name: "上海店", address: "上海市徐匯區建國西路336弄1號樓 RichandRare Mansion", hours: "星期一至日 11:30 至 19:30" },
      "zh-CN": { name: "上海店", address: "上海市徐汇区建国西路336弄1号楼 RichandRare Mansion", hours: "周一至周日 11:30 至 19:30" },
      "fr-FR": { name: "Boutique de Shanghai", hours: "Du lundi au dimanche, de 11 h 30 à 19 h 30" },
      "es-ES": { name: "Boutique de Shanghái", hours: "De lunes a domingo, de 11:30 a 19:30" },
      "ja-JP": { name: "上海ブティック", address: "上海市徐匯区建国西路336弄1号楼 RichandRare Mansion", hours: "月曜日から日曜日 11:30〜19:30" },
    },
  },
]

/** Publications from the old site's Awards and media page, June 2022 to October 2023. */
export const PRESS = [
  "Corriere Adriatico", "Harper's Bazaar", "ELLE", "Vogue", "Cosmopolitan", "Marie Claire",
  "Dreams", "Sing Tao", "JNA", "Wen Wei Po", "Hong Kong Economic Times", "Luxurious Magazine",
  "CAVALIERI e CAVALLI", "Overjewels", "Artron",
]

type Locale = "en" | "zh-HK" | "zh-CN" | "fr-FR" | "es-ES" | "ja-JP"

/** The notice on pages that still wait for Ethan's approval. Remove it per page once the text is approved. */
const DRAFT: Record<Locale, string> = {
  en: "_This page is a draft and is waiting for review. It is not yet in force._\n\n",
  "zh-HK": "_此頁為草稿，正待審閱，尚未生效。_\n\n",
  "zh-CN": "_此页为草稿，正待审阅，尚未生效。_\n\n",
  "fr-FR": "_Cette page est un brouillon en cours de relecture. Elle n'est pas encore en vigueur._\n\n",
  "es-ES": "_Esta página es un borrador pendiente de revisión. Todavía no está en vigor._\n\n",
  "ja-JP": "_このページは下書きで、確認待ちです。まだ効力はありません。_\n\n",
}

/**
 * Ring sizes by inside circumference. EU is the ISO 8653 size (the circumference in mm).
 * HK and US are the usual conversions; check them against the boutique's ring sizer before the page goes live.
 */
const RING_SIZES: [circumference: number, hk: number, eu: number, us: string][] = [
  [46.5, 8, 47, "3¾"],
  [47.7, 9, 48, "4¼"],
  [48.7, 10, 49, "4¾"],
  [49.9, 11, 50, "5¼"],
  [50.9, 12, 51, "5½"],
  [52.1, 13, 52, "6"],
  [53.1, 14, 53, "6½"],
  [54.3, 15, 54, "7"],
  [55.6, 16, 56, "7½"],
  [56.5, 17, 57, "7¾"],
  [57.5, 18, 58, "8¼"],
  [58.7, 19, 59, "8¾"],
  [59.7, 20, 60, "9"],
  [60.9, 21, 61, "9½"],
  [61.9, 22, 62, "10"],
]

const sizeTable = (head: string[], decimalComma = false) =>
  [
    `| ${head.join(" | ")} |`,
    `|${head.map(() => " --- ").join("|")}|`,
    ...RING_SIZES.map(([c, hk, eu, us]) => {
      const mm = decimalComma ? c.toFixed(1).replace(".", ",") : c.toFixed(1)
      return `| ${mm} | ${hk} | ${eu} | ${us} |`
    }),
  ].join("\n")

/** The returns page. Pieces are not taken back or refunded. Staff can change the wording in the admin. */
export const RETURNS: Record<Locale, string> = {
  en: `We do not accept returns, and we do not give refunds or exchanges. Every sale of a Rich & Rare piece is final, whether it is bought online or in a boutique.

## Before you buy

See the piece in person at our Hong Kong or Shanghai boutique, or ask for a video call if you are abroad. You can [book an appointment](/en/client-service#appointment) at any time.

Choose your ring size with the [ring size guide](/en/info/size-guide), or ask us to send a ring sizer.

## Questions about an order

Write to cs@richandrare.com with your order number and we will reply.`,
  "zh-HK": `我們不接受退貨，亦不提供退款或換貨。無論在網上或店舖購買，Rich & Rare 的所有作品一經售出，概不退換。

## 購買之前

歡迎到訪我們的香港或上海店舖親身欣賞作品；如身在外地，可預約視像通話。你可隨時[預約到店](/zh-hk/client-service#appointment)。

請參考[戒指尺寸指南](/zh-hk/info/size-guide)選擇尺寸，或向我們索取戒指尺寸量度工具。

## 訂單查詢

請寫信至 cs@richandrare.com，並附上訂單編號，我們會盡快回覆。`,
  "zh-CN": `我们不接受退货，也不提供退款或换货。无论在线上还是在店铺购买，Rich & Rare 的所有作品一经售出，概不退换。

## 购买之前

欢迎到访我们的香港或上海店铺亲自欣赏作品；如身在海外，可预约视频通话。你可以随时[预约到店](/zh-cn/client-service#appointment)。

请参考[戒指尺寸指南](/zh-cn/info/size-guide)选择尺寸，或向我们索取戒指尺寸测量工具。

## 订单咨询

请发邮件至 cs@richandrare.com，并附上订单编号，我们会尽快回复。`,
  "fr-FR": `Nous n'acceptons pas les retours et nous n'accordons ni remboursement ni échange. Toute vente d'une pièce Rich & Rare est définitive, qu'elle ait lieu en ligne ou en boutique.

## Avant d'acheter

Découvrez la pièce en personne dans notre boutique de Hong Kong ou de Shanghai, ou demandez un appel vidéo si vous êtes à l'étranger. Vous pouvez [prendre rendez-vous](/fr/client-service#appointment) à tout moment.

Choisissez votre taille avec le [guide des tailles de bague](/fr/info/size-guide), ou demandez-nous de vous envoyer un baguier.

## Une question sur une commande

Écrivez à cs@richandrare.com en indiquant votre numéro de commande et nous vous répondrons.`,
  "es-ES": `No aceptamos devoluciones ni ofrecemos reembolsos o cambios. Toda venta de una pieza de Rich & Rare es definitiva, ya sea en línea o en una boutique.

## Antes de comprar

Ve la pieza en persona en nuestra boutique de Hong Kong o de Shanghái, o pide una videollamada si estás en el extranjero. Puedes [pedir cita](/es/client-service#appointment) cuando quieras.

Elige tu talla con la [guía de tallas de anillo](/es/info/size-guide) o pídenos que te enviemos un medidor de anillos.

## Preguntas sobre un pedido

Escribe a cs@richandrare.com con tu número de pedido y te responderemos.`,
  "ja-JP": `返品はお受けしておらず、返金や交換も承っておりません。Rich & Rareの作品は、オンラインでもブティックでも、ご購入が確定した時点で販売成立となります。

## ご購入の前に

香港または上海のブティックで実際に作品をご覧いただけます。海外にお住まいの場合はビデオ通話もご利用ください。[ご予約](/ja/client-service#appointment)はいつでも承ります。

リングのサイズは[リングサイズガイド](/ja/info/size-guide)でお選びいただけます。リングサイズゲージもお送りします。

## ご注文について

ご注文番号を添えて cs@richandrare.com までご連絡ください。ご返信いたします。`,
}

type PageText = { title: string; body: string }

export const PAGES: {
  handle: string
  title: string
  body: string
  footer_group: "service" | "house" | "legal" | "none"
  rank: number
  published?: boolean
  tr: Partial<Record<Exclude<Locale, "en">, PageText>>
}[] = [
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
    tr: {
      "zh-HK": {
        title: "關於 Rich & Rare",
        body: `Elsa Zhao 於 2014 年在香港中環創立 Rich & Rare，是一間高級珠寶工作室。

系列分為兩大類。Rare 為高級珠寶：收藏家系列、工匠系列及 Black。Rich 為日常珠寶：古幣系列、態度系列、奇幻拼圖系列、字母系列及美好時光系列。

## 一路走來

- 2014 年：工作室於香港中環開業
- 2017 年：上海店開業
- 2018 年：香港店開業
- 2021 年：首個網上商店
- 2023 年：Rich & Rare 作品於佛羅倫斯雙年展展出

現時店舖位於中環雲咸街12號及上海建國西路。`,
      },
      "zh-CN": {
        title: "关于 Rich & Rare",
        body: `Elsa Zhao 于 2014 年在香港中环创立 Rich & Rare，是一家高级珠宝工作室。

系列分为两大类。Rare 为高级珠宝：收藏家系列、工匠系列及 Black。Rich 为日常珠宝：古币系列、态度系列、奇幻拼图系列、字母系列及美好时光系列。

## 一路走来

- 2014 年：工作室在香港中环开业
- 2017 年：上海店开业
- 2018 年：香港店开业
- 2021 年：首家网上商店
- 2023 年：Rich & Rare 作品在佛罗伦萨双年展展出

目前店铺位于中环云咸街12号及上海建国西路。`,
      },
      "fr-FR": {
        title: "À propos de Rich & Rare",
        body: `Elsa Zhao a fondé Rich & Rare en 2014, un atelier de joaillerie à Central, Hong Kong.

Les collections se répartissent en deux familles. Rare réunit la haute joaillerie : Collector, Artisan et Black. Rich réunit les bijoux de tous les jours : Ancient, Attitude, Magic Puzzle, Alphabet et Festival.

## Notre parcours

- 2014 : ouverture de l'atelier à Central, Hong Kong
- 2017 : ouverture d'une boutique à Shanghai
- 2018 : ouverture d'une boutique à Hong Kong
- 2021 : première boutique en ligne
- 2023 : des créations Rich & Rare sont exposées à la Biennale de Florence

Aujourd'hui, les boutiques se trouvent au 12 Wyndham Street à Central et sur West Jianguo Road à Shanghai.`,
      },
      "es-ES": {
        title: "Sobre Rich & Rare",
        body: `Elsa Zhao fundó Rich & Rare en 2014 como taller de joyería fina en Central, Hong Kong.

Las colecciones se dividen en dos familias. Rare es la alta joyería: Collector, Artisan y Black. Rich es la joyería para cada día: Ancient, Attitude, Magic Puzzle, Alphabet y Festival.

## Nuestra trayectoria

- 2014: abre el taller en Central, Hong Kong
- 2017: abre una boutique en Shanghái
- 2018: abre una boutique en Hong Kong
- 2021: la primera tienda online
- 2023: piezas de Rich & Rare se exponen en la Bienal de Florencia

Hoy las boutiques están en el 12 de Wyndham Street, en Central, y en West Jianguo Road, en Shanghái.`,
      },
      "ja-JP": {
        title: "Rich & Rareについて",
        body: `Elsa Zhaoは2014年、香港セントラルにファインジュエリーのスタジオとしてRich & Rareを創業しました。

コレクションは2つのファミリーに分かれます。Rareはハイジュエリーで、Collector、Artisan、Blackがあります。Richは日常のためのジュエリーで、Ancient、Attitude、Magic Puzzle、Alphabet、Festivalがあります。

## これまでの歩み

- 2014年：香港セントラルにスタジオを開設
- 2017年：上海にブティックを開設
- 2018年：香港にブティックを開設
- 2021年：初のオンラインショップを開設
- 2023年：フィレンツェ・ビエンナーレでRich & Rareの作品を展示

現在、ブティックはセントラルのウィンダム・ストリート12番地と、上海の建国西路にあります。`,
      },
    },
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
    tr: {
      "zh-HK": {
        title: "送貨及進口關稅",
        body: `## 免費送貨

所有訂單均以投保速遞寄出，送達時須簽收。你亦可到香港中環雲咸街12號店舖自取訂單。

現貨作品於付款確認後由香港寄出。訂製作品的製作時間會列於產品頁及購物袋，作品寄出時我們會以電郵通知你。

## 進口關稅及稅項

寄往香港以外地區的訂單，目的地國家或地區可能徵收進口關稅及稅項。這些費用並不包括在我們的價格內，須於包裹到達時由你支付。金額視乎當地規定及訂單價值而定。

## 送貨地區

我們送貨至結帳時列出的國家及地區。如你的國家或地區不在其中，請聯絡 cs@richandrare.com。`,
      },
      "zh-CN": {
        title: "配送及进口关税",
        body: `## 免费配送

所有订单均以投保快递寄出，送达时须签收。你也可以到香港中环云咸街12号店铺自取订单。

现货作品在付款确认后从香港寄出。定制作品的制作周期会显示在商品页及购物袋中，作品寄出时我们会通过电子邮件通知你。

## 进口关税及税费

寄往香港以外地区的订单，目的地国家或地区可能征收进口关税及税费。这些费用不包含在我们的价格中，须在包裹到达时由你支付。金额取决于当地规定及订单价值。

## 配送地区

我们配送至结账时列出的国家和地区。如果你的国家或地区不在其中，请联系 cs@richandrare.com。`,
      },
      "fr-FR": {
        title: "Livraison et droits de douane",
        body: `## La livraison est offerte

Chaque commande voyage par transporteur assuré et doit être signée à la réception. Vous pouvez aussi retirer votre commande dans notre boutique au 12 Wyndham Street, Central, Hong Kong.

Les pièces en stock quittent Hong Kong dès que votre paiement est validé. Les pièces réalisées sur commande indiquent leur délai sur la page du produit et dans votre panier, et nous vous écrivons quand votre pièce est expédiée.

## Droits de douane et taxes

Les commandes livrées hors de Hong Kong peuvent être soumises à des droits de douane et taxes d'importation par le pays de destination. Ils ne sont pas compris dans nos prix et sont à votre charge à l'arrivée du colis. Le montant dépend des règles de votre pays et de la valeur de la commande.

## Pays de livraison

Nous livrons dans les pays proposés lors du paiement. Si votre pays n'y figure pas, écrivez à cs@richandrare.com.`,
      },
      "es-ES": {
        title: "Envío y aranceles",
        body: `## El envío es gratuito

Cada pedido viaja con un servicio de mensajería asegurado y requiere firma a la entrega. También puedes recoger tu pedido en nuestra boutique de 12 Wyndham Street, Central, Hong Kong.

Las piezas en stock salen de Hong Kong en cuanto se confirma tu pago. Las piezas hechas por encargo indican su plazo en la página del producto y en tu cesta, y te enviamos un correo cuando tu pieza está en camino.

## Aranceles e impuestos de importación

Los pedidos entregados fuera de Hong Kong pueden estar sujetos a aranceles e impuestos de importación del país de destino. No están incluidos en nuestros precios y los pagas tú cuando llega el paquete. El importe depende de las normas de tu país y del valor del pedido.

## Dónde enviamos

Enviamos a los países que aparecen al pagar. Si tu país no aparece, escribe a cs@richandrare.com.`,
      },
      "ja-JP": {
        title: "配送と輸入関税",
        body: `## 配送料は無料です

すべてのご注文は保険付きの宅配便でお届けし、受け取り時にご署名が必要です。香港セントラル、ウィンダム・ストリート12番地のブティックでお受け取りいただくこともできます。

在庫のある作品は、お支払いの確認後に香港から発送します。受注制作の作品は、制作期間を商品ページとバッグに表示し、発送時にメールでお知らせします。

## 輸入関税と税金

香港以外へお届けするご注文には、お届け先の国で輸入関税と税金が課される場合があります。これらは当店の価格に含まれておらず、荷物の到着時にお客様にお支払いいただきます。金額はお客様の国の規則とご注文の金額によって異なります。

## 配送先

チェックアウトに表示される国へお届けします。お住まいの国が表示されない場合は、cs@richandrare.com までご連絡ください。`,
      },
    },
  },
  {
    handle: "returns",
    title: "Returns and refunds",
    footer_group: "service",
    rank: 1,
    published: true,
    body: RETURNS.en,
    tr: {
      "zh-HK": { title: "退貨及退款", body: RETURNS["zh-HK"] },
      "zh-CN": { title: "退货及退款", body: RETURNS["zh-CN"] },
      "fr-FR": { title: "Retours et remboursements", body: RETURNS["fr-FR"] },
      "es-ES": { title: "Devoluciones y reembolsos", body: RETURNS["es-ES"] },
      "ja-JP": { title: "返品と返金", body: RETURNS["ja-JP"] },
    },
  },
  {
    handle: "care",
    title: "Care and warranty",
    footer_group: "service",
    rank: 2,
    published: true,
    body: DRAFT.en + `Keep each piece in its Rich & Rare box or pouch, away from other jewellery. Put jewellery on after perfume and cream, and take it off before swimming or sport. Clean gold with a soft dry cloth.

Our boutiques can check and clean your pieces. Write to cs@richandrare.com to arrange it.`,
    tr: {
      "zh-HK": {
        title: "保養及保用",
        body: DRAFT["zh-HK"] + `請將每件作品存放於 Rich & Rare 首飾盒或首飾袋內，與其他首飾分開。請在使用香水及護膚霜後才佩戴首飾，游泳或運動前請先除下。請以柔軟乾布清潔黃金。

我們的店舖可為你檢查及清潔作品。請寫信至 cs@richandrare.com 安排。`,
      },
      "zh-CN": {
        title: "保养及保修",
        body: DRAFT["zh-CN"] + `请将每件作品存放在 Rich & Rare 首饰盒或首饰袋中，与其他首饰分开。请在使用香水和护肤霜之后再佩戴首饰，游泳或运动前请先摘下。请用柔软的干布清洁黄金。

我们的店铺可以为你检查和清洁作品。请发邮件至 cs@richandrare.com 安排。`,
      },
      "fr-FR": {
        title: "Entretien et garantie",
        body: DRAFT["fr-FR"] + `Rangez chaque pièce dans son écrin ou sa pochette Rich & Rare, à l'écart de vos autres bijoux. Mettez vos bijoux après le parfum et la crème, et retirez-les avant de nager ou de faire du sport. Nettoyez l'or avec un chiffon doux et sec.

Nos boutiques peuvent vérifier et nettoyer vos pièces. Écrivez à cs@richandrare.com pour l'organiser.`,
      },
      "es-ES": {
        title: "Cuidado y garantía",
        body: DRAFT["es-ES"] + `Guarda cada pieza en su estuche o bolsa de Rich & Rare, separada de otras joyas. Ponte las joyas después del perfume y la crema, y quítatelas antes de nadar o hacer deporte. Limpia el oro con un paño suave y seco.

Nuestras boutiques pueden revisar y limpiar tus piezas. Escribe a cs@richandrare.com para organizarlo.`,
      },
      "ja-JP": {
        title: "お手入れと保証",
        body: DRAFT["ja-JP"] + `作品はそれぞれRich & Rareのボックスかポーチに入れ、ほかのジュエリーと分けて保管してください。ジュエリーは香水やクリームをつけた後に身につけ、水泳や運動の前には外してください。ゴールドは柔らかい乾いた布で拭いてください。

当店のブティックで作品の点検とクリーニングを承ります。cs@richandrare.com までご連絡ください。`,
      },
    },
  },
  {
    handle: "size-guide",
    title: "Ring size guide",
    footer_group: "service",
    rank: 3,
    published: true,
    body: DRAFT.en + `To find your size, wrap a thin strip of paper around the base of your finger, mark where it meets and measure the length in millimetres. Find that circumference in the table below. Sizes differ slightly between makers, so use the table as a guide. If you are between two sizes, choose the larger.

${sizeTable(["Circumference (mm)", "HK", "EU", "US"])}

If you are not sure of your size, book an appointment at one of our boutiques and we will measure your finger, or write to cs@richandrare.com and we will send you a ring sizer.`,
    tr: {
      "zh-HK": {
        title: "戒指尺寸指南",
        body: DRAFT["zh-HK"] + `量度尺寸時，可用一條幼紙條圍繞手指根部一圈，在接合處做記號，再以毫米量度長度，然後在下表找出相應的圓周。各品牌的尺寸略有差異，下表僅供參考。如介乎兩個尺寸之間，請選較大的一個。

${sizeTable(["圓周（毫米）", "港度", "歐洲", "美國"])}

如不確定尺寸，歡迎預約到店，我們會為你量度手指；或寫信至 cs@richandrare.com，我們會寄上戒指尺寸量度工具。`,
      },
      "zh-CN": {
        title: "戒指尺寸指南",
        body: DRAFT["zh-CN"] + `测量尺寸时，可用一条细纸条绕手指根部一圈，在接合处做记号，再以毫米测量长度，然后在下表中找到相应的周长。各品牌的尺寸略有差异，下表仅供参考。如介于两个尺寸之间，请选择较大的一个。

${sizeTable(["周长（毫米）", "港度", "欧洲", "美国"])}

如不确定尺寸，欢迎预约到店，我们会为你测量手指；或发邮件至 cs@richandrare.com，我们会寄上戒指尺寸测量工具。`,
      },
      "fr-FR": {
        title: "Guide des tailles de bague",
        body: DRAFT["fr-FR"] + `Pour trouver votre taille, entourez la base de votre doigt d'une fine bande de papier, marquez le point de jonction et mesurez la longueur en millimètres. Cherchez ce tour de doigt dans le tableau ci-dessous. Les tailles varient légèrement d'un joaillier à l'autre : servez-vous du tableau comme repère. Si vous hésitez entre deux tailles, choisissez la plus grande.

${sizeTable(["Tour de doigt (mm)", "HK", "UE", "US"], true)}

Si vous n'êtes pas sûr de votre taille, prenez rendez-vous dans l'une de nos boutiques pour que nous mesurions votre doigt, ou écrivez à cs@richandrare.com et nous vous enverrons un baguier.`,
      },
      "es-ES": {
        title: "Guía de tallas de anillo",
        body: DRAFT["es-ES"] + `Para saber tu talla, rodea la base del dedo con una tira fina de papel, marca dónde se junta y mide la longitud en milímetros. Busca esa circunferencia en la tabla. Las tallas varían un poco entre joyeros, así que usa la tabla como referencia. Si estás entre dos tallas, elige la mayor.

${sizeTable(["Circunferencia (mm)", "HK", "UE", "EE. UU."], true)}

Si no sabes tu talla, pide cita en una de nuestras boutiques y te mediremos el dedo, o escribe a cs@richandrare.com y te enviaremos un medidor de anillos.`,
      },
      "ja-JP": {
        title: "リングサイズガイド",
        body: DRAFT["ja-JP"] + `サイズを測るには、細い紙を指の付け根に一周巻き、重なる位置に印をつけて、長さをミリ単位で測ります。その周囲長を下の表で探してください。サイズはメーカーによって多少異なるため、表は目安としてお使いください。2つのサイズの間で迷う場合は、大きいほうをお選びください。

${sizeTable(["周囲長（mm）", "香港", "欧州", "米国"])}

サイズがわからない場合は、ブティックをご予約いただければ指のサイズをお測りします。または cs@richandrare.com までご連絡いただければ、リングサイズゲージをお送りします。`,
      },
    },
  },
  {
    handle: "faq",
    title: "Questions",
    footer_group: "service",
    rank: 4,
    published: true,
    body: DRAFT.en + `## Which currency will I pay in?

Prices are in Hong Kong dollars (HKD), and your card is charged in HKD. Your bank may convert the amount to your own currency.

## Can I pay with Alipay or WeChat Pay?

Card, Apple Pay and Google Pay are available at launch. Alipay and WeChat Pay will follow.

## Can I see a piece before I buy?

Yes. Book an appointment at our Hong Kong or Shanghai boutique, or a video call if you are abroad.`,
    tr: {
      "zh-HK": {
        title: "常見問題",
        body: DRAFT["zh-HK"] + `## 我會以哪種貨幣付款？

價格以港元（HKD）標示，你的信用卡亦會以港元扣款。你的銀行可能會將金額兌換為你所用的貨幣。

## 可以用支付寶或微信支付嗎？

開業時接受信用卡、Apple Pay 及 Google Pay。支付寶及微信支付稍後推出。

## 購買前可以先看看作品嗎？

可以。請預約到訪我們的香港或上海店舖；如身在外地，亦可預約視像通話。`,
      },
      "zh-CN": {
        title: "常见问题",
        body: DRAFT["zh-CN"] + `## 我会用哪种货币付款？

价格以港元（HKD）标示，你的银行卡也会以港元扣款。你的银行可能会将金额换算为你所用的货币。

## 可以用支付宝或微信支付吗？

上线时支持银行卡、Apple Pay 和 Google Pay。支付宝和微信支付稍后推出。

## 购买前可以先看看作品吗？

可以。请预约到访我们的香港或上海店铺；如身在海外，也可以预约视频通话。`,
      },
      "fr-FR": {
        title: "Questions fréquentes",
        body: DRAFT["fr-FR"] + `## Dans quelle devise vais-je payer ?

Les prix sont en dollars de Hong Kong (HKD) et votre carte est débitée en HKD. Votre banque peut convertir le montant dans votre devise.

## Puis-je payer avec Alipay ou WeChat Pay ?

La carte bancaire, Apple Pay et Google Pay sont disponibles dès l'ouverture. Alipay et WeChat Pay suivront.

## Puis-je voir une pièce avant de l'acheter ?

Oui. Prenez rendez-vous dans notre boutique de Hong Kong ou de Shanghai, ou pour un appel vidéo si vous êtes à l'étranger.`,
      },
      "es-ES": {
        title: "Preguntas frecuentes",
        body: DRAFT["es-ES"] + `## ¿En qué moneda pagaré?

Los precios están en dólares de Hong Kong (HKD) y el cargo en tu tarjeta se hace en HKD. Tu banco puede convertir el importe a tu moneda.

## ¿Puedo pagar con Alipay o WeChat Pay?

En el lanzamiento se aceptan tarjeta, Apple Pay y Google Pay. Alipay y WeChat Pay llegarán más adelante.

## ¿Puedo ver una pieza antes de comprarla?

Sí. Pide cita en nuestra boutique de Hong Kong o de Shanghái, o una videollamada si estás en el extranjero.`,
      },
      "ja-JP": {
        title: "よくあるご質問",
        body: DRAFT["ja-JP"] + `## どの通貨で支払いますか？

価格は香港ドル（HKD）で表示され、カードには香港ドルで請求されます。ご利用の銀行でお客様の通貨に換算される場合があります。

## AlipayやWeChat Payは使えますか？

オープン時はクレジットカード、Apple Pay、Google Payをご利用いただけます。AlipayとWeChat Payは今後対応予定です。

## 購入前に作品を見られますか？

はい。香港または上海のブティックをご予約ください。海外にお住まいの場合はビデオ通話も承ります。`,
      },
    },
  },
  {
    handle: "terms",
    title: "Terms of sale",
    footer_group: "legal",
    rank: 0,
    published: true,
    body: DRAFT.en + `The seller is Beyond Diamond Limited, a company registered in Hong Kong, trading as Rich & Rare.

Prices are in Hong Kong dollars. Delivery is free. Import duties and taxes outside Hong Kong are paid by the buyer. The full terms will be published here after legal review.`,
    tr: {
      "zh-HK": {
        title: "銷售條款",
        body: DRAFT["zh-HK"] + `賣方為 Beyond Diamond Limited，一間於香港註冊的公司，以 Rich & Rare 名義經營。

價格以港元標示。送貨免費。香港以外地區的進口關稅及稅項由買方支付。完整條款將於法律審閱後在此公佈。`,
      },
      "zh-CN": {
        title: "销售条款",
        body: DRAFT["zh-CN"] + `卖方为 Beyond Diamond Limited，一家在香港注册的公司，以 Rich & Rare 名义经营。

价格以港元标示。配送免费。香港以外地区的进口关税及税费由买方支付。完整条款将在法律审阅后在此公布。`,
      },
      "fr-FR": {
        title: "Conditions de vente",
        body: DRAFT["fr-FR"] + `Le vendeur est Beyond Diamond Limited, société immatriculée à Hong Kong, exerçant sous le nom Rich & Rare.

Les prix sont en dollars de Hong Kong. La livraison est offerte. Hors de Hong Kong, les droits de douane et taxes d'importation sont à la charge de l'acheteur. Les conditions complètes seront publiées ici après relecture juridique.`,
      },
      "es-ES": {
        title: "Condiciones de venta",
        body: DRAFT["es-ES"] + `El vendedor es Beyond Diamond Limited, una sociedad registrada en Hong Kong que opera como Rich & Rare.

Los precios están en dólares de Hong Kong. El envío es gratuito. Fuera de Hong Kong, los aranceles e impuestos de importación corren a cargo del comprador. Las condiciones completas se publicarán aquí tras la revisión legal.`,
      },
      "ja-JP": {
        title: "販売条件",
        body: DRAFT["ja-JP"] + `販売者は香港で登記された会社Beyond Diamond Limitedで、Rich & Rareの名称で営業しています。

価格は香港ドルで表示しています。配送料は無料です。香港以外での輸入関税と税金は購入者のご負担となります。販売条件の全文は法務確認後にこちらに掲載します。`,
      },
    },
  },
  {
    handle: "privacy",
    title: "Privacy policy",
    footer_group: "legal",
    rank: 1,
    published: true,
    body: DRAFT.en + `Beyond Diamond Limited collects the personal data you give us when you order, create an account or ask for an appointment: your name, email, phone number and delivery address. We use it to process your order and answer your requests. Card details are handled by Stripe and never reach our servers.

We do not send you marketing emails unless you tick the box yourself. To see, correct or delete your data, write to cs@richandrare.com. The full policy and personal information collection statement will be published here after legal review.`,
    tr: {
      "zh-HK": {
        title: "私隱政策",
        body: DRAFT["zh-HK"] + `當你訂購、建立帳戶或預約時，Beyond Diamond Limited 會收集你提供的個人資料：姓名、電郵、電話號碼及送貨地址。我們使用這些資料處理你的訂單及回覆你的查詢。信用卡資料由 Stripe 處理，不會傳送至我們的伺服器。

除非你自行勾選，否則我們不會向你發送推廣電郵。如需查閱、更正或刪除你的資料，請寫信至 cs@richandrare.com。完整政策及收集個人資料聲明將於法律審閱後在此公佈。`,
      },
      "zh-CN": {
        title: "隐私政策",
        body: DRAFT["zh-CN"] + `当你下单、创建账户或预约时，Beyond Diamond Limited 会收集你提供的个人信息：姓名、电子邮箱、电话号码及收货地址。我们使用这些信息处理你的订单并回复你的请求。银行卡信息由 Stripe 处理，不会传送到我们的服务器。

除非你自行勾选，否则我们不会向你发送营销邮件。如需查阅、更正或删除你的信息，请发邮件至 cs@richandrare.com。完整政策及个人信息收集声明将在法律审阅后在此公布。`,
      },
      "fr-FR": {
        title: "Politique de confidentialité",
        body: DRAFT["fr-FR"] + `Beyond Diamond Limited collecte les données personnelles que vous nous confiez lorsque vous passez commande, créez un compte ou demandez un rendez-vous : votre nom, votre e-mail, votre numéro de téléphone et votre adresse de livraison. Nous les utilisons pour traiter votre commande et répondre à vos demandes. Les données de carte sont traitées par Stripe et ne parviennent jamais à nos serveurs.

Nous ne vous envoyons pas d'e-mails marketing, sauf si vous cochez vous-même la case. Pour consulter, corriger ou supprimer vos données, écrivez à cs@richandrare.com. La politique complète et la déclaration relative à la collecte des données personnelles seront publiées ici après relecture juridique.`,
      },
      "es-ES": {
        title: "Política de privacidad",
        body: DRAFT["es-ES"] + `Beyond Diamond Limited recoge los datos personales que nos das al hacer un pedido, crear una cuenta o pedir una cita: tu nombre, correo electrónico, número de teléfono y dirección de entrega. Los usamos para tramitar tu pedido y responder a tus solicitudes. Los datos de la tarjeta los gestiona Stripe y nunca llegan a nuestros servidores.

No te enviamos correos de marketing a menos que marques tú la casilla. Para consultar, corregir o eliminar tus datos, escribe a cs@richandrare.com. La política completa y la declaración sobre la recogida de datos personales se publicarán aquí tras la revisión legal.`,
      },
      "ja-JP": {
        title: "プライバシーポリシー",
        body: DRAFT["ja-JP"] + `Beyond Diamond Limitedは、ご注文、アカウント作成、ご予約の際にお客様からいただく個人情報（お名前、メールアドレス、電話番号、お届け先住所）を収集します。これらはご注文の処理とお問い合わせへの回答に使用します。カード情報はStripeが処理し、当社のサーバーに届くことはありません。

お客様ご自身でチェックを入れない限り、マーケティングメールはお送りしません。個人情報の確認、訂正、削除をご希望の場合は、cs@richandrare.com までご連絡ください。ポリシーの全文と個人情報収集に関する声明は、法務確認後にこちらに掲載します。`,
      },
    },
  },
  {
    handle: "cookies",
    title: "Cookie notice",
    footer_group: "legal",
    rank: 2,
    published: true,
    body: DRAFT.en + `We use cookies that the shop needs to work: your bag, your language and your sign-in. We do not use advertising cookies. Analytics stay off unless you agree to them.`,
    tr: {
      "zh-HK": { title: "Cookie 聲明", body: DRAFT["zh-HK"] + `我們使用網店運作所需的 Cookie：你的購物袋、語言及登入狀態。我們不使用廣告 Cookie。除非你同意，否則不會啟用分析工具。` },
      "zh-CN": { title: "Cookie 声明", body: DRAFT["zh-CN"] + `我们使用网店运行所需的 Cookie：你的购物袋、语言和登录状态。我们不使用广告 Cookie。除非你同意，否则不会启用分析工具。` },
      "fr-FR": { title: "Cookies", body: DRAFT["fr-FR"] + `Nous utilisons les cookies nécessaires au fonctionnement de la boutique : votre panier, votre langue et votre connexion. Nous n'utilisons pas de cookies publicitaires. La mesure d'audience reste désactivée tant que vous ne l'acceptez pas.` },
      "es-ES": { title: "Aviso de cookies", body: DRAFT["es-ES"] + `Usamos las cookies que la tienda necesita para funcionar: tu cesta, tu idioma y tu inicio de sesión. No usamos cookies publicitarias. La analítica permanece desactivada salvo que la aceptes.` },
      "ja-JP": { title: "Cookieについて", body: DRAFT["ja-JP"] + `当サイトでは、ショップの動作に必要なCookie（バッグ、言語、ログイン状態）を使用しています。広告用のCookieは使用していません。アナリティクスは、お客様が同意されない限り無効のままです。` },
    },
  },
]
