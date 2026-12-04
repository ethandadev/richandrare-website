"""
Pieces from the Tmall product sheet (经典款 and 珠串 folders), cleaned for the website.

Each entry: item code(s), folder, collection handle or None, category, kind of piece,
English name, Simplified Chinese name, metal (en, zh), stones (en, zh), English description,
Simplified Chinese description, price in RMB (from the Tmall sheet), antique coin yes/no,
images to use (list of source file names inside the folder's 主图, in display order).

Names are written from the Tmall titles with the marketing wording removed. Descriptions only state
what the title says (metal, stones, shape). Staff review everything before launch.
"""

G = "gold"
PG = "pure gold"
# (folder, handle, item_number, collection, category, kind, en, zh, metal_en, metal_zh, stones_en, stones_zh, desc_en, desc_zh, rmb, antique, images)
# images: "first" = main image 1 only, otherwise explicit names. Transparent cut-outs are added by build.py when present.

PIECES = [
    # ---- classic: artisan ----
    ("24936-20794-19812", "artisan-24936", "24936, 20794, 19812", "artisan", "brooch", "brooch", "Dog brooch and pendant", "狗狗胸针吊坠两用款", "18K gold", "18K金", "", "", "An 18K gold dog that is worn as a brooch or as a pendant.", "18K金狗狗造型，可作胸针或吊坠佩戴。", 43500, False),
    ("45715", "artisan-45715", "45715", "artisan", "brooch", "brooch", "Schnauzer brooch and pendant", "雪纳瑞胸针吊坠", "Gold", "K金", "Diamond", "钻石", "A gold schnauzer set with diamonds, worn as a brooch or a pendant.", "K金雪纳瑞造型，镶钻石，可作胸针或吊坠佩戴。", 30800, False),
    ("43148", "artisan-43148", "43148", "artisan", "earrings", "earrings", "Stallion earrings", "骏马耳环", "Gold", "K金", "Sapphire, diamond", "蓝宝石、钻石", "Gold horse earrings set with sapphires and diamonds. The same design is also made as a brooch and a pendant.", "K金骏马耳环，镶蓝宝石及钻石。同款也有胸针和吊坠形式。", 105000, False),
    ("44867", "artisan-44867", "44867", "artisan", "bracelets", "bangle", "Serpent bangle", "灵蛇手镯", "Gold", "K金", "Diamond", "钻石", "A gold snake bangle set with diamonds.", "K金灵蛇手镯，镶钻石。", 61500, False),
    ("50499", "artisan-50499", "50499", "artisan", "necklace", "necklace", "Holding hands necklace", "牵手项链", "Pure gold", "足金", "Diamond", "钻石", "A pure gold necklace of two hands joined, set with diamonds.", "足金牵手项链，镶钻石。", 25500, False),
    ("50552", "artisan-50552", "50552", "artisan", "necklace", "necklace", "Face necklace", "面容项链", "Pure gold", "足金", "", "", "A pure gold necklace with a face motif.", "足金面容造型项链。", 39900, False),
    ("50551", "artisan-50551", "50551", "artisan", "rings", "ring", "Face touch ring", "抚颜戒指", "Pure gold", "足金", "", "", "A pure gold ring.", "足金抚颜戒指。", 36500, False),
    ("50373", "artisan-50373", "50373", "artisan", "necklace", "necklace", "Holding hands necklace, plain", "牵手项链", "Pure gold", "足金", "", "", "A pure gold necklace of two hands joined.", "足金牵手项链。", 26900, False),
    ("38752", "artisan-38752", "38752", "artisan", "rings", "ring", "Serpent ring", "灵蛇戒指", "18K gold", "18K金", "Sapphire, diamond", "蓝宝石、钻石", "An 18K gold snake ring set with sapphires and diamonds.", "18K金灵蛇戒指，镶蓝宝石及钻石。", 36800, False),
    ("44794", "artisan-44794", "44794", "artisan", "brooch", "brooch", "Tiger brooch", "老虎胸针", "Gold", "K金", "Sapphire, ceramic, black onyx, diamond", "蓝宝石、陶瓷、黑玛瑙、钻石", "A gold tiger brooch set with sapphires, ceramic, black onyx and diamonds.", "K金老虎胸针，镶蓝宝石、陶瓷、黑玛瑙及钻石。", 97800, False),
    ("38281", "artisan-38281", "38281", "artisan", "brooch", "brooch", "Flying elephant brooch", "飞象胸针", "Gold", "K金", "Topaz, amethyst, diamond", "托帕石、紫水晶、钻石", "A gold elephant brooch set with topaz, amethyst and diamonds.", "K金飞象胸针，镶托帕石、紫水晶及钻石。", 77000, False),
    ("16944", "artisan-16944", "16944", "artisan", "earrings", "earrings", "Asymmetric double ginkgo leaf earrings", "双片不对称银杏叶耳环", "18K yellow gold", "18K黄金", "", "", "18K yellow gold earrings, each with two ginkgo leaves of different sizes.", "18K黄金耳环，每只两片大小不同的银杏叶。", 58000, False),
    ("29171", "artisan-29171", "29171", "artisan", "bracelets", "bangle", "Ginkgo leaf open bangle", "银杏叶开口手镯", "18K gold", "18K金", "Diamond", "钻石", "An open 18K gold bangle of ginkgo leaves set with diamonds.", "18K金银杏叶开口手镯，镶钻石。", 72800, False),
    ("38753", "artisan-38753", "38753", "artisan", "brooch", "brooch", "Serpent rose brooch", "灵蛇蔷薇胸针", "Gold", "K金", "White mother-of-pearl, black onyx, diamond", "白贝母、黑玛瑙、钻石", "A gold brooch of a snake and a rose, set with white mother-of-pearl, black onyx and diamonds.", "K金灵蛇蔷薇胸针，镶白贝母、黑玛瑙及钻石。", 108000, False),
    ("43172", "artisan-43172", "43172", "artisan", "rings", "ring", "Stallion ring", "骏马戒指", "Gold", "K金", "Sapphire, black onyx, diamond", "蓝宝石、黑玛瑙、钻石", "A gold horse ring set with sapphires, black onyx and diamonds.", "K金骏马戒指，镶蓝宝石、黑玛瑙及钻石。", 108000, False),
    ("38787", "artisan-38787", "38787", "artisan", "earrings", "earrings", "Serpent earrings", "灵蛇耳环", "18K gold", "18K金", "Sapphire, diamond", "蓝宝石、钻石", "18K gold snake earrings set with sapphires and diamonds.", "18K金灵蛇耳环，镶蓝宝石及钻石。", 89800, False),
    ("38783", "artisan-38783", "38783", "artisan", "brooch", "brooch", "Auspicious dragon rose brooch", "祥龙蔷薇胸针", "18K gold", "18K金", "Topaz, white mother-of-pearl, diamond", "托帕石、白贝母、钻石", "An 18K gold brooch of a dragon with a rose, set with topaz, white mother-of-pearl and diamonds.", "18K金祥龙蔷薇胸针，镶托帕石、白贝母及钻石。", 71000, False),
    ("33243", "artisan-33243", "33243", "artisan", "rings", "ring", "Ginkgo leaf ring", "银杏叶戒指", "Gold", "K金", "Diamond", "钻石", "A gold ginkgo leaf ring set with diamonds.", "K金银杏叶戒指，镶钻石。", 28800, False),
    ("33244", "artisan-33244", "33244", "artisan", "necklace", "necklace", "Ginkgo leaf necklace", "银杏叶项链", "Gold", "K金", "Diamond", "钻石", "A gold ginkgo leaf necklace set with diamonds.", "K金银杏叶项链，镶钻石。", 21800, False),
    ("33044", "artisan-33044", "33044", "artisan", "necklace", "necklace", "Ginkgo leaf collar necklace", "银杏叶项圈", "18K gold", "18K金", "Diamond", "钻石", "An 18K gold collar necklace with a ginkgo leaf, set with diamonds.", "18K金银杏叶项圈，镶钻石。", 45800, False),
    # ---- classic: ancient coin ----
    ("38255", "ancient-38255", "38255", "ancient", "others", "pendant", "Antique silver coin pendant with emerald", "古银币祖母绿吊坠", "Gold", "K金", "Antique silver coin, emerald", "古银币、祖母绿", "A gold pendant holding an antique silver coin, with emerald.", "K金吊坠，配古银币及祖母绿。", 9900, True),
    ("21921-22141", "ancient-21921", "21921, 22141", "ancient", "others", "pendant", "Bird antique silver coin pendant", "小鸟古银币吊坠", "Gold", "K金", "Antique silver coin", "古银币", "A pendant holding an antique silver coin with a bird.", "小鸟古银币吊坠。", 5800, True),
    ("49268", "ancient-49268", "49268", "ancient", "earrings", "earrings", "Antique silver coin earrings with emerald", "古银币祖母绿耳环", "Gold", "K金", "Antique silver coin, emerald", "古银币、祖母绿", "Gold earrings holding antique silver coins, with emeralds.", "K金耳环，配古银币及祖母绿。", 15800, True),
    # ---- classic: attitude ----
    ("27237", "attitude-27237", "27237", "attitude", "earrings", "earrings", "Smiling face earrings", "笑脸表情耳环", "18K yellow gold", "18K黄金", "Diamond, black onyx", "钻石、黑玛瑙", "18K yellow gold smiling face earrings set with diamonds and black onyx.", "18K黄金笑脸表情耳环，镶钻石及黑玛瑙。", 42800, False),
    # ---- classic: pure gold ----
    ("48770", "classic-48770", "48770", None, "others", "pendant", "Laughing face pendant with diamond", "大笑表情吊坠", "Pure gold", "足金", "Diamond", "钻石", "A pure gold laughing face pendant set with diamonds.", "足金大笑表情吊坠，镶钻石。", 5900, False),
    ("48769", "classic-48769", "48769", None, "others", "pendant", "Laughing face pendant", "大笑表情吊坠", "Pure gold", "足金", "", "", "A pure gold laughing face pendant.", "足金大笑表情吊坠。", 4500, False),
    ("47896", "classic-47896", "47896", None, "necklace", "necklace", "Green agate necklace", "绿玛瑙项链", "Pure gold", "足金", "Green agate", "绿玛瑙", "A pure gold necklace set with green agate.", "足金项链，配绿玛瑙。", 41500, False),
    ("50295", "classic-50295", "50295", None, "rings", "ring", "Diamond ring", "钻石戒指", "Pure gold", "足金", "Diamond", "钻石", "A pure gold ring set with diamonds.", "足金戒指，镶钻石。", 13800, False),
    ("49207", "classic-49207", "49207", None, "earrings", "earrings", "Diamond earrings", "钻石耳环", "Pure gold", "足金", "Diamond", "钻石", "Pure gold earrings set with diamonds.", "足金耳环，镶钻石。", 27600, False),
    ("48836", "classic-48836", "48836", None, "earrings", "earrings", "Pure gold earrings", "足金耳环", "Pure gold", "足金", "", "", "Pure gold earrings.", "足金耳环。", 38900, False),
    ("45735", "classic-45735", "45735", None, "necklace", "necklace", "Gold bean necklace", "金豆豆项链", "Pure gold", "足金", "Diamond", "钻石", "A pure gold necklace of small gold beans, set with diamonds.", "足金金豆豆项链，镶钻石。", 109000, False),
    ("46997", "classic-46997", "46997", None, "necklace", "necklace", "Little perfection necklace", "小圆满项链", "Pure gold", "足金", "", "", "A pure gold necklace with a round gold bead pendant.", "足金小圆满造型项链。", 13500, False),
    ("49327", "classic-49327", "49327", None, "bracelets", "bracelet", "Horse leads the way red cord bracelet", "一马当先红绳手链", "Pure gold", "足金", "Diamond", "钻石", "A red cord bracelet with a pure gold horse, set with diamonds.", "红绳手链，配足金一马当先吊饰，镶钻石。", 11500, False),
    ("49301", "classic-49301", "49301", None, "rings", "ring", "Emerald pinky ring", "祖母绿尾戒", "Pure gold", "足金", "Emerald, diamond", "祖母绿、钻石", "A pure gold pinky ring set with emerald and diamonds.", "足金尾戒，镶祖母绿及钻石。", 25500, False),
    ("49305", "classic-49305", "49305", None, "necklace", "necklace", "Tiger plaque necklace with tiger's eye", "虎牌项链", "Pure gold", "足金", "Tiger's eye, diamond", "虎眼石、钻石", "A pure gold tiger plaque necklace set with tiger's eye and diamonds.", "足金虎牌项链，镶虎眼石及钻石。", 94900, False),
    ("47004", "classic-47004", "47004", None, "necklace", "necklace", "Wealth rolling in necklace", "财源滚滚项链", "Pure gold", "足金", "", "", "A pure gold necklace.", "足金财源滚滚项链。", 12900, False),
    ("48525", "classic-48525", "48525", None, "earrings", "earrings", "Tiger plaque earrings", "虎牌耳环", "Pure gold", "足金", "Diamond", "钻石", "Pure gold tiger plaque earrings set with diamonds.", "足金虎牌耳环，镶钻石。", 56000, False),
    ("45849", "classic-45849", "45849", None, "necklace", "necklace", "Tiger stripe collar necklace", "虎纹项圈", "Pure gold", "足金", "", "", "A pure gold collar necklace with a tiger stripe pattern.", "足金虎纹项圈。", 84700, False),
    ("47841", "classic-47841", "47841", None, "earrings", "earrings", "Eight directions of wealth stud earrings", "八方来财耳钉", "Pure gold", "足金", "Diamond", "钻石", "Pure gold stud earrings set with diamonds.", "足金耳钉，镶钻石。", 16500, False),
    ("49227", "classic-49227", "49227", None, "bracelets", "bracelet", "Ruby, sapphire and emerald bracelet", "红宝石蓝宝石祖母绿手链", "Pure gold", "足金", "Ruby, sapphire, emerald", "红宝石、蓝宝石、祖母绿", "A pure gold bracelet set with ruby, sapphire and emerald.", "足金手链，镶红宝石、蓝宝石及祖母绿。", 89000, False),
    ("49617", "classic-49617", "49617", None, "earrings", "earrings", "Pure gold earrings, second design", "足金耳环", "Pure gold", "足金", "", "", "Pure gold earrings.", "足金耳环。", 14900, False),
    ("48535", "classic-48535", "48535", None, "necklace", "necklace", "Tiger plaque necklace", "虎牌项链", "Pure gold", "足金", "Tiger's eye", "虎眼石", "A pure gold tiger plaque necklace set with tiger's eye.", "足金虎牌项链，配虎眼石。", 76500, False),
    ("48753", "classic-48753", "48753", None, "rings", "ring", "Pure gold ring", "足金戒指", "Pure gold", "足金", "", "", "A pure gold ring.", "足金戒指。", 21600, False),
    ("47861", "classic-47861", "47861", None, "necklace", "necklace", "Gold magnet necklace", "吸金石项链", "Pure gold", "足金", "Diamond", "钻石", "A pure gold necklace set with diamonds.", "足金吸金石项链，镶钻石。", 15900, False),
    # ---- classic: infinity and plain ----
    ("44679", "classic-44679", "44679", None, "necklace", "necklace", "Tiger stripe ceramic necklace", "陶瓷钻石项链", "Gold", "K金", "Ceramic, diamond", "陶瓷、钻石", "A gold necklace set with ceramic and diamonds.", "K金项链，镶陶瓷及钻石。", 52500, False),
    ("44694", "classic-44694", "44694", None, "rings", "ring", "Tiger stripe black onyx ring", "钻石黑玛瑙戒指", "18K gold", "18K金", "Diamond, black onyx", "钻石、黑玛瑙", "An 18K gold ring set with diamonds and black onyx.", "18K金戒指，镶钻石及黑玛瑙。", 15800, False),
    ("45194", "classic-45194", "45194", None, "bracelets", "bracelet", "Tiger bracelet", "老虎手链", "Gold", "K金", "Sapphire, ceramic, diamond", "蓝宝石、陶瓷、钻石", "A gold tiger bracelet set with sapphires, ceramic and diamonds.", "K金老虎手链，镶蓝宝石、陶瓷及钻石。", 99000, False),
    ("44037", "classic-44037", "44037", None, "rings", "ring", "Tiger stripe ceramic ring", "陶瓷蓝宝石钻石戒指", "Gold", "K金", "Sapphire, ceramic, diamond", "蓝宝石、陶瓷、钻石", "A gold ring set with sapphires, ceramic and diamonds.", "K金戒指，镶蓝宝石、陶瓷及钻石。", 55000, False),
    ("40175", "classic-40175", "40175", None, "necklace", "necklace", "Black onyx and enamel necklace", "黑玛瑙珐琅彩项链", "Gold", "K金", "Black onyx, enamel, diamond", "黑玛瑙、珐琅彩、钻石", "A gold necklace set with black onyx, enamel and diamonds.", "K金项链，配黑玛瑙、珐琅彩及钻石。", 112000, False),
    ("37127", "classic-37127", "37127", None, "rings", "ring", "Black onyx and diamond ring", "黑玛瑙钻石戒指", "18K white gold", "18K白金", "Black onyx, diamond", "黑玛瑙、钻石", "An 18K white gold ring set with black onyx and diamonds.", "18K白金戒指，镶黑玛瑙及钻石。", 32800, False),
    ("38901", "classic-38901", "38901", None, "brooch", "brooch", "Topaz and crystal brooch", "托帕石水晶胸针", "Gold", "K金", "Topaz, rock crystal, black onyx, diamond", "托帕石、水晶、黑玛瑙、钻石", "A brooch set with topaz, rock crystal, black onyx and diamonds.", "胸针，镶托帕石、水晶、黑玛瑙及钻石。", 39800, False),
    ("39454", "classic-39454", "39454", None, "bracelets", "bracelet", "Dragon carnelian bracelet", "有龙则灵红玉髓手链", "18K gold", "18K金", "Carnelian", "红玉髓", "A red cord bracelet with an 18K gold dragon and carnelian.", "红绳手链，配18K金龙及红玉髓。", 4800, False),
    ("42928", "classic-42928", "42928", None, "rings", "ring", "Emerald, black onyx and diamond ring", "祖母绿黑玛瑙钻石戒指", "Gold", "K金", "Emerald, black onyx, diamond", "祖母绿、黑玛瑙、钻石", "A ring set with emeralds, black onyx and diamonds.", "戒指，镶祖母绿、黑玛瑙及钻石。", 79800, False),
    ("47837", "classic-47837", "47837", None, "earrings", "earrings", "Sapphire and ceramic stud earrings", "蓝宝石陶瓷耳钉", "18K gold", "18K金", "Sapphire, ceramic, diamond", "蓝宝石、陶瓷、钻石", "18K gold stud earrings set with sapphires, ceramic and diamonds.", "18K金耳钉，镶蓝宝石、陶瓷及钻石。", 47200, False),
]

# Zodiac pendants: folder 十二生肖, image number inside the folder, item number, price
ZODIAC = [
    ("horse", "马", "Horse", 2, "48880", 16200),
    ("rat", "鼠", "Rat", 3, "48881", 15800),
    ("ox", "牛", "Ox", 4, "48882", 16500),
    ("tiger", "虎", "Tiger", 5, "48883", 16100),
    ("dragon", "龙", "Dragon", 6, "48884", 13980),
    ("snake", "蛇", "Snake", 7, "48885", 12000),
    ("rabbit", "兔", "Rabbit", 8, "48886", 15100),
    ("goat", "羊", "Goat", 9, "48889", 15500),
    ("monkey", "猴", "Monkey", 10, "48890", 15800),
    ("rooster", "鸡", "Rooster", 11, "48891", 13000),
    ("pig", "猪", "Pig", 12, "48892", 18300),
    ("dog", "狗", "Dog", 13, "48893", 18200),
]

# Lite bead necklaces (珠串). code, English name, Chinese name, stones en, stones zh, metals en, metals zh, price
LITE = [
    ("52091", "Black gold super necklace", "黑金超项链", "Black gold stone", "黑金超", "18K gold or alloy", "18K金/合金", 1680),
    ("52095", "Turquoise necklace in gold or alloy", "绿松石项链", "Turquoise", "绿松石", "18K gold or alloy", "18K金/合金", 790),
    ("52089", "Amethyst and pearl necklace", "紫水晶珍珠项链", "Amethyst, pearl", "紫水晶、珍珠", "18K gold", "18K金", 1880),
    ("52097", "Midnight blue lapis necklace", "深夜蓝青金石项链", "Lapis lazuli", "青金石", "18K gold or alloy", "18K金/合金", 2880),
    ("52096", "Lavender blue spot stone necklace", "薰衣草蓝点石项链", "Blue spot stone", "蓝点石", "18K gold or alloy", "18K金/合金", 1780),
    ("52015", "Azurite necklace", "蓝铜矿项链", "Azurite", "蓝铜矿", "18K gold", "18K金", 590),
    ("52019", "Marble necklace", "大理石项链", "Marble", "大理石", "18K gold", "18K金", 880),
    ("52541", "Circus yellow agate necklace", "马戏团黄玛瑙项链", "Yellow agate", "黄玛瑙", "18K gold or alloy", "18K金/合金", 2200),
    ("52477", "Streaky bacon stone necklace", "五花肉石项链", "Streaky bacon stone", "五花肉石", "18K gold or alloy", "18K金/合金", 1980),
    ("52010", "Turquoise necklace in 18K gold", "绿松石项链", "Turquoise", "绿松石", "18K gold", "18K金", 580),
    ("52539", "Bubble bead rose quartz necklace", "泡泡珠粉晶项链", "Rose quartz", "粉晶", "18K gold, alloy or pure gold", "18K金/合金/足金", 4280),
    ("52017", "Malachite necklace", "孔雀石项链", "Malachite", "孔雀石", "18K gold", "18K金", 880),
    ("52538", "Lapis necklace", "青金石项链", "Lapis lazuli", "青金石", "18K gold or alloy", "18K金/合金", 3500),
    ("52542", "Small joys malachite necklace", "小确幸孔雀石项链", "Malachite", "孔雀石", "18K gold, alloy or pure gold", "18K金/合金/足金", 880),
]

# Already in the catalogue under another handle (found by item number), so not added again.
ALREADY_ON_SITE = {"artisan-24936", "artisan-16944", "artisan-38783", "ancient-21921", "classic-39454"}
PIECES = [p for p in PIECES if p[1] not in ALREADY_ON_SITE]
