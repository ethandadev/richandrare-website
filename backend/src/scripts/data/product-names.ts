/**
 * Display names for the 75 pieces on sale, approved by Ethan on 2026-12-05. Short name first, then the piece type,
 * written for the shop rather than translated word for word from the Chinese. `from` is the English name the piece
 * had before: a piece renamed by staff since then is left alone.
 */
export type ProductName = { from: string; en: string; "zh-HK": string; "zh-CN": string; "fr-FR": string; "es-ES": string; "ja-JP": string }

export const PRODUCT_NAMES: Record<string, ProductName> = {
  "artisan-45715": {
    "from": "Schnauzer brooch and pendant",
    "en": "Schnauzer brooch pendant",
    "zh-HK": "史納沙胸針吊墜",
    "zh-CN": "史纳沙胸针吊坠",
    "fr-FR": "Broche pendentif Schnauzer",
    "es-ES": "Broche colgante Schnauzer",
    "ja-JP": "シュナウザー ブローチペンダント"
  },
  "artisan-43148": {
    "from": "Stallion earrings",
    "en": "Stallion earrings",
    "zh-HK": "駿馬耳環",
    "zh-CN": "骏马耳环",
    "fr-FR": "Boucles d'oreilles Étalon",
    "es-ES": "Pendientes Semental",
    "ja-JP": "スタリオン イヤリング"
  },
  "artisan-44867": {
    "from": "Serpent bangle",
    "en": "Serpent bangle",
    "zh-HK": "靈蛇手鐲",
    "zh-CN": "灵蛇手镯",
    "fr-FR": "Bracelet jonc Serpent",
    "es-ES": "Brazalete Serpiente",
    "ja-JP": "サーペント バングル"
  },
  "artisan-50499": {
    "from": "Holding hands necklace",
    "en": "Entwined hands necklace",
    "zh-HK": "相扣之手項鏈",
    "zh-CN": "相扣之手项链",
    "fr-FR": "Collier Mains enlacées",
    "es-ES": "Collar Manos entrelazadas",
    "ja-JP": "手と手 ネックレス"
  },
  "artisan-50552": {
    "from": "Face necklace",
    "en": "Visage necklace",
    "zh-HK": "容顏項鏈",
    "zh-CN": "容颜项链",
    "fr-FR": "Collier Visage",
    "es-ES": "Collar Rostro",
    "ja-JP": "ヴィサージュ ネックレス"
  },
  "artisan-50551": {
    "from": "Face touch ring",
    "en": "Tender touch ring",
    "zh-HK": "輕撫戒指",
    "zh-CN": "轻抚戒指",
    "fr-FR": "Bague Caresse",
    "es-ES": "Anillo Caricia",
    "ja-JP": "やさしい仕草 リング"
  },
  "artisan-50373": {
    "from": "Holding hands necklace, plain",
    "en": "Entwined hands necklace, plain",
    "zh-HK": "相扣之手項鏈，素面",
    "zh-CN": "相扣之手项链，素面",
    "fr-FR": "Collier Mains enlacées, uni",
    "es-ES": "Collar Manos entrelazadas, liso",
    "ja-JP": "手と手 ネックレス プレーン"
  },
  "artisan-38752": {
    "from": "Serpent ring",
    "en": "Serpent ring",
    "zh-HK": "靈蛇戒指",
    "zh-CN": "灵蛇戒指",
    "fr-FR": "Bague Serpent",
    "es-ES": "Anillo Serpiente",
    "ja-JP": "サーペント リング"
  },
  "artisan-44794": {
    "from": "Tiger brooch",
    "en": "Tiger brooch",
    "zh-HK": "猛虎胸針",
    "zh-CN": "猛虎胸针",
    "fr-FR": "Broche Tigre",
    "es-ES": "Broche Tigre",
    "ja-JP": "タイガー ブローチ"
  },
  "artisan-38281": {
    "from": "Flying elephant brooch",
    "en": "Flying elephant brooch",
    "zh-HK": "飛象胸針",
    "zh-CN": "飞象胸针",
    "fr-FR": "Broche Éléphant volant",
    "es-ES": "Broche Elefante volador",
    "ja-JP": "空飛ぶ象 ブローチ"
  },
  "artisan-29171": {
    "from": "Ginkgo leaf open bangle",
    "en": "Ginkgo open bangle",
    "zh-HK": "銀杏開口手鐲",
    "zh-CN": "银杏开口手镯",
    "fr-FR": "Jonc ouvert Ginkgo",
    "es-ES": "Brazalete abierto Ginkgo",
    "ja-JP": "ギンコ オープンバングル"
  },
  "artisan-38753": {
    "from": "Serpent rose brooch",
    "en": "Serpent rose brooch",
    "zh-HK": "靈蛇玫瑰胸針",
    "zh-CN": "灵蛇玫瑰胸针",
    "fr-FR": "Broche Serpent et rose",
    "es-ES": "Broche Serpiente y rosa",
    "ja-JP": "サーペント ローズ ブローチ"
  },
  "artisan-43172": {
    "from": "Stallion ring",
    "en": "Stallion ring",
    "zh-HK": "駿馬戒指",
    "zh-CN": "骏马戒指",
    "fr-FR": "Bague Étalon",
    "es-ES": "Anillo Semental",
    "ja-JP": "スタリオン リング"
  },
  "artisan-38787": {
    "from": "Serpent earrings",
    "en": "Serpent earrings",
    "zh-HK": "靈蛇耳環",
    "zh-CN": "灵蛇耳环",
    "fr-FR": "Boucles d'oreilles Serpent",
    "es-ES": "Pendientes Serpiente",
    "ja-JP": "サーペント イヤリング"
  },
  "artisan-33243": {
    "from": "Ginkgo leaf ring",
    "en": "Ginkgo ring",
    "zh-HK": "銀杏戒指",
    "zh-CN": "银杏戒指",
    "fr-FR": "Bague Ginkgo",
    "es-ES": "Anillo Ginkgo",
    "ja-JP": "ギンコ リング"
  },
  "artisan-33244": {
    "from": "Ginkgo leaf necklace",
    "en": "Ginkgo necklace",
    "zh-HK": "銀杏項鏈",
    "zh-CN": "银杏项链",
    "fr-FR": "Collier Ginkgo",
    "es-ES": "Collar Ginkgo",
    "ja-JP": "ギンコ ネックレス"
  },
  "artisan-33044": {
    "from": "Ginkgo leaf collar necklace",
    "en": "Ginkgo collar",
    "zh-HK": "銀杏頸圈項鏈",
    "zh-CN": "银杏颈圈项链",
    "fr-FR": "Collier ras-du-cou Ginkgo",
    "es-ES": "Gargantilla Ginkgo",
    "ja-JP": "ギンコ カラーネックレス"
  },
  "ancient-38255": {
    "from": "Antique silver coin pendant with emerald",
    "en": "Ancient coin pendant, emerald",
    "zh-HK": "古幣吊墜，祖母綠",
    "zh-CN": "古币吊坠，祖母绿",
    "fr-FR": "Pendentif Pièce antique, émeraude",
    "es-ES": "Colgante Moneda antigua, esmeralda",
    "ja-JP": "アンティークコイン ペンダント エメラルド"
  },
  "ancient-49268": {
    "from": "Antique silver coin earrings with emerald",
    "en": "Ancient coin earrings, emerald",
    "zh-HK": "古幣耳環，祖母綠",
    "zh-CN": "古币耳环，祖母绿",
    "fr-FR": "Boucles d'oreilles Pièce antique, émeraude",
    "es-ES": "Pendientes Moneda antigua, esmeralda",
    "ja-JP": "アンティークコイン イヤリング エメラルド"
  },
  "attitude-27237": {
    "from": "Smiling face earrings",
    "en": "Smile earrings",
    "zh-HK": "微笑耳環",
    "zh-CN": "微笑耳环",
    "fr-FR": "Boucles d'oreilles Sourire",
    "es-ES": "Pendientes Sonrisa",
    "ja-JP": "スマイル イヤリング"
  },
  "classic-48770": {
    "from": "Laughing face pendant with diamond",
    "en": "Joy pendant, diamond",
    "zh-HK": "歡顏吊墜，鑽石",
    "zh-CN": "欢颜吊坠，钻石",
    "fr-FR": "Pendentif Joie, diamant",
    "es-ES": "Colgante Alegría, diamante",
    "ja-JP": "ジョイ ペンダント ダイヤモンド"
  },
  "classic-48769": {
    "from": "Laughing face pendant",
    "en": "Joy pendant",
    "zh-HK": "歡顏吊墜",
    "zh-CN": "欢颜吊坠",
    "fr-FR": "Pendentif Joie",
    "es-ES": "Colgante Alegría",
    "ja-JP": "ジョイ ペンダント"
  },
  "classic-47896": {
    "from": "Green agate necklace",
    "en": "Green agate necklace",
    "zh-HK": "綠瑪瑙項鏈",
    "zh-CN": "绿玛瑙项链",
    "fr-FR": "Collier en agate verte",
    "es-ES": "Collar de ágata verde",
    "ja-JP": "グリーンアゲート ネックレス"
  },
  "classic-50295": {
    "from": "Diamond ring",
    "en": "Diamond ring",
    "zh-HK": "鑽石戒指",
    "zh-CN": "钻石戒指",
    "fr-FR": "Bague diamant",
    "es-ES": "Anillo de diamantes",
    "ja-JP": "ダイヤモンド リング"
  },
  "classic-49207": {
    "from": "Diamond earrings",
    "en": "Diamond earrings",
    "zh-HK": "鑽石耳環",
    "zh-CN": "钻石耳环",
    "fr-FR": "Boucles d'oreilles diamant",
    "es-ES": "Pendientes de diamantes",
    "ja-JP": "ダイヤモンド イヤリング"
  },
  "classic-48836": {
    "from": "Pure gold earrings",
    "en": "Pure gold earrings",
    "zh-HK": "足金耳環",
    "zh-CN": "足金耳环",
    "fr-FR": "Boucles d'oreilles en or pur",
    "es-ES": "Pendientes de oro puro",
    "ja-JP": "純金 イヤリング"
  },
  "classic-45735": {
    "from": "Gold bean necklace",
    "en": "Bean necklace",
    "zh-HK": "金豆項鏈",
    "zh-CN": "金豆项链",
    "fr-FR": "Collier Haricot d'or",
    "es-ES": "Collar Judía de oro",
    "ja-JP": "ゴールドビーン ネックレス"
  },
  "classic-46997": {
    "from": "Little perfection necklace",
    "en": "Petite perfection necklace",
    "zh-HK": "小圓滿項鏈",
    "zh-CN": "小圆满项链",
    "fr-FR": "Collier Petite perfection",
    "es-ES": "Collar Pequeña perfección",
    "ja-JP": "プティ パーフェクション ネックレス"
  },
  "classic-49327": {
    "from": "Horse leads the way red cord bracelet",
    "en": "Gallop bracelet, red cord",
    "zh-HK": "奔騰紅繩手鏈",
    "zh-CN": "奔腾红绳手链",
    "fr-FR": "Bracelet Galop, cordon rouge",
    "es-ES": "Pulsera Galope, cordón rojo",
    "ja-JP": "ギャロップ ブレスレット レッドコード"
  },
  "classic-49301": {
    "from": "Emerald pinky ring",
    "en": "Emerald little finger ring",
    "zh-HK": "祖母綠尾戒",
    "zh-CN": "祖母绿尾戒",
    "fr-FR": "Bague auriculaire émeraude",
    "es-ES": "Anillo meñique de esmeralda",
    "ja-JP": "エメラルド ピンキーリング"
  },
  "classic-49305": {
    "from": "Tiger plaque necklace with tiger's eye",
    "en": "Tiger plaque necklace, tiger's eye",
    "zh-HK": "虎牌項鏈，虎眼石",
    "zh-CN": "虎牌项链，虎眼石",
    "fr-FR": "Collier Plaque tigre, œil-de-tigre",
    "es-ES": "Collar Placa tigre, ojo de tigre",
    "ja-JP": "タイガープレート ネックレス タイガーアイ"
  },
  "classic-48525": {
    "from": "Tiger plaque earrings",
    "en": "Tiger plaque earrings",
    "zh-HK": "虎牌耳環",
    "zh-CN": "虎牌耳环",
    "fr-FR": "Boucles d'oreilles Plaque tigre",
    "es-ES": "Pendientes Placa tigre",
    "ja-JP": "タイガープレート イヤリング"
  },
  "classic-48535": {
    "from": "Tiger plaque necklace",
    "en": "Tiger plaque necklace",
    "zh-HK": "虎牌項鏈",
    "zh-CN": "虎牌项链",
    "fr-FR": "Collier Plaque tigre",
    "es-ES": "Collar Placa tigre",
    "ja-JP": "タイガープレート ネックレス"
  },
  "classic-47004": {
    "from": "Wealth rolling in necklace",
    "en": "Rolling fortune necklace",
    "zh-HK": "財源滾滾項鏈",
    "zh-CN": "财源滚滚项链",
    "fr-FR": "Collier Fortune roulante",
    "es-ES": "Collar Fortuna rodante",
    "ja-JP": "ローリング フォーチュン ネックレス"
  },
  "classic-45849": {
    "from": "Tiger stripe collar necklace",
    "en": "Tiger stripe collar",
    "zh-HK": "虎紋頸圈項鏈",
    "zh-CN": "虎纹颈圈项链",
    "fr-FR": "Collier ras-du-cou Rayures de tigre",
    "es-ES": "Gargantilla Rayas de tigre",
    "ja-JP": "タイガーストライプ カラーネックレス"
  },
  "classic-47841": {
    "from": "Eight directions of wealth stud earrings",
    "en": "Eight fortunes stud earrings",
    "zh-HK": "八方來財耳釘",
    "zh-CN": "八方来财耳钉",
    "fr-FR": "Clous d'oreilles Huit fortunes",
    "es-ES": "Pendientes de botón Ocho fortunas",
    "ja-JP": "エイト フォーチュン スタッドイヤリング"
  },
  "classic-49227": {
    "from": "Ruby, sapphire and emerald bracelet",
    "en": "Ruby, sapphire and emerald bracelet",
    "zh-HK": "紅寶石、藍寶石及祖母綠手鏈",
    "zh-CN": "红宝石、蓝宝石及祖母绿手链",
    "fr-FR": "Bracelet rubis, saphirs et émeraudes",
    "es-ES": "Pulsera de rubíes, zafiros y esmeraldas",
    "ja-JP": "ルビー、サファイア、エメラルド ブレスレット"
  },
  "classic-49617": {
    "from": "Pure gold earrings, second design",
    "en": "Pure gold earrings II",
    "zh-HK": "足金耳環 II",
    "zh-CN": "足金耳环 II",
    "fr-FR": "Boucles d'oreilles en or pur II",
    "es-ES": "Pendientes de oro puro II",
    "ja-JP": "純金 イヤリング II"
  },
  "classic-48753": {
    "from": "Pure gold ring",
    "en": "Pure gold ring",
    "zh-HK": "足金戒指",
    "zh-CN": "足金戒指",
    "fr-FR": "Bague en or pur",
    "es-ES": "Anillo de oro puro",
    "ja-JP": "純金 リング"
  },
  "classic-47861": {
    "from": "Gold magnet necklace",
    "en": "Magnet necklace",
    "zh-HK": "金磁扣項鏈",
    "zh-CN": "金磁扣项链",
    "fr-FR": "Collier Aimant",
    "es-ES": "Collar Imán",
    "ja-JP": "マグネット ネックレス"
  },
  "classic-44679": {
    "from": "Tiger stripe ceramic necklace",
    "en": "Tiger stripe ceramic necklace",
    "zh-HK": "虎紋陶瓷項鏈",
    "zh-CN": "虎纹陶瓷项链",
    "fr-FR": "Collier céramique Rayures de tigre",
    "es-ES": "Collar de cerámica Rayas de tigre",
    "ja-JP": "タイガーストライプ セラミック ネックレス"
  },
  "classic-44694": {
    "from": "Tiger stripe black onyx ring",
    "en": "Tiger stripe onyx ring",
    "zh-HK": "虎紋黑瑪瑙戒指",
    "zh-CN": "虎纹黑玛瑙戒指",
    "fr-FR": "Bague onyx Rayures de tigre",
    "es-ES": "Anillo de ónix Rayas de tigre",
    "ja-JP": "タイガーストライプ オニキス リング"
  },
  "classic-45194": {
    "from": "Tiger bracelet",
    "en": "Tiger bracelet",
    "zh-HK": "猛虎手鏈",
    "zh-CN": "猛虎手链",
    "fr-FR": "Bracelet Tigre",
    "es-ES": "Pulsera Tigre",
    "ja-JP": "タイガー ブレスレット"
  },
  "classic-44037": {
    "from": "Tiger stripe ceramic ring",
    "en": "Tiger stripe ceramic ring",
    "zh-HK": "虎紋陶瓷戒指",
    "zh-CN": "虎纹陶瓷戒指",
    "fr-FR": "Bague céramique Rayures de tigre",
    "es-ES": "Anillo de cerámica Rayas de tigre",
    "ja-JP": "タイガーストライプ セラミック リング"
  },
  "classic-40175": {
    "from": "Black onyx and enamel necklace",
    "en": "Black onyx and enamel necklace",
    "zh-HK": "黑瑪瑙琺瑯項鏈",
    "zh-CN": "黑玛瑙珐琅项链",
    "fr-FR": "Collier onyx et émail",
    "es-ES": "Collar de ónix y esmalte",
    "ja-JP": "オニキス エナメル ネックレス"
  },
  "classic-37127": {
    "from": "Black onyx and diamond ring",
    "en": "Black onyx and diamond ring",
    "zh-HK": "黑瑪瑙鑽石戒指",
    "zh-CN": "黑玛瑙钻石戒指",
    "fr-FR": "Bague onyx et diamants",
    "es-ES": "Anillo de ónix y diamantes",
    "ja-JP": "オニキス ダイヤモンド リング"
  },
  "classic-38901": {
    "from": "Topaz and crystal brooch",
    "en": "Topaz and crystal brooch",
    "zh-HK": "黃玉水晶胸針",
    "zh-CN": "黄玉水晶胸针",
    "fr-FR": "Broche topaze et cristal",
    "es-ES": "Broche de topacio y cristal",
    "ja-JP": "トパーズ クリスタル ブローチ"
  },
  "classic-42928": {
    "from": "Emerald, black onyx and diamond ring",
    "en": "Emerald, black onyx and diamond ring",
    "zh-HK": "祖母綠黑瑪瑙鑽石戒指",
    "zh-CN": "祖母绿黑玛瑙钻石戒指",
    "fr-FR": "Bague émeraude, onyx et diamants",
    "es-ES": "Anillo de esmeralda, ónix y diamantes",
    "ja-JP": "エメラルド オニキス ダイヤモンド リング"
  },
  "classic-47837": {
    "from": "Sapphire and ceramic stud earrings",
    "en": "Sapphire and ceramic stud earrings",
    "zh-HK": "藍寶石陶瓷耳釘",
    "zh-CN": "蓝宝石陶瓷耳钉",
    "fr-FR": "Clous d'oreilles saphir et céramique",
    "es-ES": "Pendientes de botón de zafiro y cerámica",
    "ja-JP": "サファイア セラミック スタッドイヤリング"
  },
  "classic-48880": {
    "from": "Horse zodiac pendant",
    "en": "Zodiac pendant, Horse",
    "zh-HK": "生肖吊墜．馬",
    "zh-CN": "生肖吊坠．马",
    "fr-FR": "Pendentif Zodiaque, Cheval",
    "es-ES": "Colgante Zodiaco, Caballo",
    "ja-JP": "干支ペンダント 午"
  },
  "classic-48881": {
    "from": "Rat zodiac pendant",
    "en": "Zodiac pendant, Rat",
    "zh-HK": "生肖吊墜．鼠",
    "zh-CN": "生肖吊坠．鼠",
    "fr-FR": "Pendentif Zodiaque, Rat",
    "es-ES": "Colgante Zodiaco, Rata",
    "ja-JP": "干支ペンダント 子"
  },
  "classic-48882": {
    "from": "Ox zodiac pendant",
    "en": "Zodiac pendant, Ox",
    "zh-HK": "生肖吊墜．牛",
    "zh-CN": "生肖吊坠．牛",
    "fr-FR": "Pendentif Zodiaque, Bœuf",
    "es-ES": "Colgante Zodiaco, Buey",
    "ja-JP": "干支ペンダント 丑"
  },
  "classic-48883": {
    "from": "Tiger zodiac pendant",
    "en": "Zodiac pendant, Tiger",
    "zh-HK": "生肖吊墜．虎",
    "zh-CN": "生肖吊坠．虎",
    "fr-FR": "Pendentif Zodiaque, Tigre",
    "es-ES": "Colgante Zodiaco, Tigre",
    "ja-JP": "干支ペンダント 寅"
  },
  "classic-48884": {
    "from": "Dragon zodiac pendant",
    "en": "Zodiac pendant, Dragon",
    "zh-HK": "生肖吊墜．龍",
    "zh-CN": "生肖吊坠．龙",
    "fr-FR": "Pendentif Zodiaque, Dragon",
    "es-ES": "Colgante Zodiaco, Dragón",
    "ja-JP": "干支ペンダント 辰"
  },
  "classic-48885": {
    "from": "Snake zodiac pendant",
    "en": "Zodiac pendant, Snake",
    "zh-HK": "生肖吊墜．蛇",
    "zh-CN": "生肖吊坠．蛇",
    "fr-FR": "Pendentif Zodiaque, Serpent",
    "es-ES": "Colgante Zodiaco, Serpiente",
    "ja-JP": "干支ペンダント 巳"
  },
  "classic-48886": {
    "from": "Rabbit zodiac pendant",
    "en": "Zodiac pendant, Rabbit",
    "zh-HK": "生肖吊墜．兔",
    "zh-CN": "生肖吊坠．兔",
    "fr-FR": "Pendentif Zodiaque, Lapin",
    "es-ES": "Colgante Zodiaco, Conejo",
    "ja-JP": "干支ペンダント 卯"
  },
  "classic-48889": {
    "from": "Goat zodiac pendant",
    "en": "Zodiac pendant, Goat",
    "zh-HK": "生肖吊墜．羊",
    "zh-CN": "生肖吊坠．羊",
    "fr-FR": "Pendentif Zodiaque, Chèvre",
    "es-ES": "Colgante Zodiaco, Cabra",
    "ja-JP": "干支ペンダント 未"
  },
  "classic-48890": {
    "from": "Monkey zodiac pendant",
    "en": "Zodiac pendant, Monkey",
    "zh-HK": "生肖吊墜．猴",
    "zh-CN": "生肖吊坠．猴",
    "fr-FR": "Pendentif Zodiaque, Singe",
    "es-ES": "Colgante Zodiaco, Mono",
    "ja-JP": "干支ペンダント 申"
  },
  "classic-48891": {
    "from": "Rooster zodiac pendant",
    "en": "Zodiac pendant, Rooster",
    "zh-HK": "生肖吊墜．雞",
    "zh-CN": "生肖吊坠．鸡",
    "fr-FR": "Pendentif Zodiaque, Coq",
    "es-ES": "Colgante Zodiaco, Gallo",
    "ja-JP": "干支ペンダント 酉"
  },
  "classic-48892": {
    "from": "Pig zodiac pendant",
    "en": "Zodiac pendant, Pig",
    "zh-HK": "生肖吊墜．豬",
    "zh-CN": "生肖吊坠．猪",
    "fr-FR": "Pendentif Zodiaque, Cochon",
    "es-ES": "Colgante Zodiaco, Cerdo",
    "ja-JP": "干支ペンダント 亥"
  },
  "classic-48893": {
    "from": "Dog zodiac pendant",
    "en": "Zodiac pendant, Dog",
    "zh-HK": "生肖吊墜．狗",
    "zh-CN": "生肖吊坠．狗",
    "fr-FR": "Pendentif Zodiaque, Chien",
    "es-ES": "Colgante Zodiaco, Perro",
    "ja-JP": "干支ペンダント 戌"
  },
  "lite-52091": {
    "from": "Black gold super necklace",
    "en": "Black gold necklace",
    "zh-HK": "黑金項鏈",
    "zh-CN": "黑金项链",
    "fr-FR": "Collier or noir",
    "es-ES": "Collar de oro negro",
    "ja-JP": "ブラックゴールド ネックレス"
  },
  "lite-52095": {
    "from": "Turquoise necklace in gold or alloy",
    "en": "Turquoise necklace, gold or alloy",
    "zh-HK": "綠松石項鏈，黃金或合金",
    "zh-CN": "绿松石项链，黄金或合金",
    "fr-FR": "Collier turquoise, or ou alliage",
    "es-ES": "Collar de turquesa, oro o aleación",
    "ja-JP": "ターコイズ ネックレス ゴールドまたは合金"
  },
  "lite-52089": {
    "from": "Amethyst and pearl necklace",
    "en": "Amethyst and pearl necklace",
    "zh-HK": "紫水晶珍珠項鏈",
    "zh-CN": "紫水晶珍珠项链",
    "fr-FR": "Collier améthyste et perles",
    "es-ES": "Collar de amatista y perlas",
    "ja-JP": "アメジスト パール ネックレス"
  },
  "lite-52097": {
    "from": "Midnight blue lapis necklace",
    "en": "Midnight lapis necklace",
    "zh-HK": "午夜青金石項鏈",
    "zh-CN": "午夜青金石项链",
    "fr-FR": "Collier lapis Minuit",
    "es-ES": "Collar de lapislázuli Medianoche",
    "ja-JP": "ミッドナイト ラピス ネックレス"
  },
  "lite-52096": {
    "from": "Lavender blue spot stone necklace",
    "en": "Lavender stone necklace",
    "zh-HK": "薰衣草石項鏈",
    "zh-CN": "薰衣草石项链",
    "fr-FR": "Collier pierre Lavande",
    "es-ES": "Collar de piedra Lavanda",
    "ja-JP": "ラベンダーストーン ネックレス"
  },
  "lite-52015": {
    "from": "Azurite necklace",
    "en": "Azurite necklace",
    "zh-HK": "藍銅礦項鏈",
    "zh-CN": "蓝铜矿项链",
    "fr-FR": "Collier azurite",
    "es-ES": "Collar de azurita",
    "ja-JP": "アズライト ネックレス"
  },
  "lite-52019": {
    "from": "Marble necklace",
    "en": "Marble necklace",
    "zh-HK": "大理石項鏈",
    "zh-CN": "大理石项链",
    "fr-FR": "Collier marbre",
    "es-ES": "Collar de mármol",
    "ja-JP": "マーブル ネックレス"
  },
  "lite-52541": {
    "from": "Circus yellow agate necklace",
    "en": "Yellow agate necklace",
    "zh-HK": "黃瑪瑙項鏈",
    "zh-CN": "黄玛瑙项链",
    "fr-FR": "Collier agate jaune",
    "es-ES": "Collar de ágata amarilla",
    "ja-JP": "イエローアゲート ネックレス"
  },
  "lite-52477": {
    "from": "Streaky bacon stone necklace",
    "en": "Banded stone necklace",
    "zh-HK": "條紋石項鏈",
    "zh-CN": "条纹石项链",
    "fr-FR": "Collier pierre rubanée",
    "es-ES": "Collar de piedra bandeada",
    "ja-JP": "バンデッドストーン ネックレス"
  },
  "lite-52010": {
    "from": "Turquoise necklace in 18K gold",
    "en": "Turquoise necklace, 18K gold",
    "zh-HK": "綠松石項鏈，18K金",
    "zh-CN": "绿松石项链，18K金",
    "fr-FR": "Collier turquoise, or 18 carats",
    "es-ES": "Collar de turquesa, oro de 18 quilates",
    "ja-JP": "ターコイズ ネックレス 18K ゴールド"
  },
  "lite-52539": {
    "from": "Bubble bead rose quartz necklace",
    "en": "Rose quartz bead necklace",
    "zh-HK": "粉晶珠項鏈",
    "zh-CN": "粉晶珠项链",
    "fr-FR": "Collier perles de quartz rose",
    "es-ES": "Collar de cuentas de cuarzo rosa",
    "ja-JP": "ローズクォーツ ビーズ ネックレス"
  },
  "lite-52017": {
    "from": "Malachite necklace",
    "en": "Malachite necklace",
    "zh-HK": "孔雀石項鏈",
    "zh-CN": "孔雀石项链",
    "fr-FR": "Collier malachite",
    "es-ES": "Collar de malaquita",
    "ja-JP": "マラカイト ネックレス"
  },
  "lite-52538": {
    "from": "Lapis necklace",
    "en": "Lapis necklace",
    "zh-HK": "青金石項鏈",
    "zh-CN": "青金石项链",
    "fr-FR": "Collier lapis-lazuli",
    "es-ES": "Collar de lapislázuli",
    "ja-JP": "ラピスラズリ ネックレス"
  },
  "lite-52542": {
    "from": "Small joys malachite necklace",
    "en": "Petite malachite necklace",
    "zh-HK": "孔雀石小項鏈",
    "zh-CN": "孔雀石小项链",
    "fr-FR": "Petit collier malachite",
    "es-ES": "Collar pequeño de malaquita",
    "ja-JP": "プティ マラカイト ネックレス"
  }
}
