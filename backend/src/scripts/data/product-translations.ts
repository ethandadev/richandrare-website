/**
 * Machine drafted French, Spanish and Japanese names, descriptions, metals and stones for the 75 pieces that were on sale
 * on 2026-12-04, keyed by web handle. `en` is the English name the draft was written from: a piece whose name has
 * been changed since is skipped. Staff proofread these in the admin (Products > Translations).
 */
export type ProductDraft = {
  en: string
  fr: { title: string; description: string }
  es: { title: string; description: string }
  ja: { title: string; description: string }
  metal: { fr: string; es: string; ja: string }
  stones: { fr: string; es: string; ja: string } | null
}

export const PRODUCT_DRAFTS: Record<string, ProductDraft> = {
  "artisan-45715": {
    "en": "Schnauzer brooch and pendant",
    "fr": {
      "title": "Broche et pendentif Schnauzer",
      "description": "Un schnauzer en or serti de diamants, qui se porte en broche ou en pendentif."
    },
    "es": {
      "title": "Broche y colgante Schnauzer",
      "description": "Un schnauzer de oro engastado con diamantes, que se lleva como broche o como colgante."
    },
    "ja": {
      "title": "シュナウザーのブローチ兼ペンダント",
      "description": "ダイヤモンドをあしらったゴールドのシュナウザー。ブローチにもペンダントにもお使いいただけます。"
    },
    "metal": {
      "fr": "Or",
      "es": "Oro",
      "ja": "ゴールド"
    },
    "stones": {
      "fr": "Diamant",
      "es": "Diamante",
      "ja": "ダイヤモンド"
    }
  },
  "artisan-43148": {
    "en": "Stallion earrings",
    "fr": {
      "title": "Boucles d'oreilles Étalon",
      "description": "Boucles d'oreilles en or en forme de cheval, serties de saphirs et de diamants. Le même dessin existe aussi en broche et en pendentif."
    },
    "es": {
      "title": "Pendientes Semental",
      "description": "Pendientes de oro con forma de caballo, engastados con zafiros y diamantes. El mismo diseño también se hace como broche y como colgante."
    },
    "ja": {
      "title": "スタリオンのイヤリング",
      "description": "サファイアとダイヤモンドをあしらった、ゴールドの馬のイヤリング。同じデザインでブローチとペンダントもあります。"
    },
    "metal": {
      "fr": "Or",
      "es": "Oro",
      "ja": "ゴールド"
    },
    "stones": {
      "fr": "Saphir, diamant",
      "es": "Zafiro, diamante",
      "ja": "サファイア、ダイヤモンド"
    }
  },
  "artisan-44867": {
    "en": "Serpent bangle",
    "fr": {
      "title": "Bracelet jonc Serpent",
      "description": "Un bracelet jonc en or en forme de serpent, serti de diamants."
    },
    "es": {
      "title": "Brazalete Serpiente",
      "description": "Un brazalete de oro con forma de serpiente, engastado con diamantes."
    },
    "ja": {
      "title": "サーペントのバングル",
      "description": "ダイヤモンドをあしらった、ゴールドの蛇のバングル。"
    },
    "metal": {
      "fr": "Or",
      "es": "Oro",
      "ja": "ゴールド"
    },
    "stones": {
      "fr": "Diamant",
      "es": "Diamante",
      "ja": "ダイヤモンド"
    }
  },
  "artisan-50499": {
    "en": "Holding hands necklace",
    "fr": {
      "title": "Collier Mains jointes",
      "description": "Un collier en or pur représentant deux mains jointes, serti de diamants."
    },
    "es": {
      "title": "Collar Manos unidas",
      "description": "Un collar de oro puro con dos manos unidas, engastado con diamantes."
    },
    "ja": {
      "title": "握り合う手のネックレス",
      "description": "二つの手が重なる純金のネックレス。ダイヤモンドをあしらっています。"
    },
    "metal": {
      "fr": "Or pur",
      "es": "Oro puro",
      "ja": "純金"
    },
    "stones": {
      "fr": "Diamant",
      "es": "Diamante",
      "ja": "ダイヤモンド"
    }
  },
  "artisan-50552": {
    "en": "Face necklace",
    "fr": {
      "title": "Collier Visage",
      "description": "Un collier en or pur au motif de visage."
    },
    "es": {
      "title": "Collar Rostro",
      "description": "Un collar de oro puro con un motivo de rostro."
    },
    "ja": {
      "title": "顔のネックレス",
      "description": "顔をモチーフにした純金のネックレス。"
    },
    "metal": {
      "fr": "Or pur",
      "es": "Oro puro",
      "ja": "純金"
    },
    "stones": null
  },
  "artisan-50551": {
    "en": "Face touch ring",
    "fr": {
      "title": "Bague Caresse du visage",
      "description": "Une bague en or pur."
    },
    "es": {
      "title": "Anillo Caricia en el rostro",
      "description": "Un anillo de oro puro."
    },
    "ja": {
      "title": "顔に触れるリング",
      "description": "純金のリング。"
    },
    "metal": {
      "fr": "Or pur",
      "es": "Oro puro",
      "ja": "純金"
    },
    "stones": null
  },
  "artisan-50373": {
    "en": "Holding hands necklace, plain",
    "fr": {
      "title": "Collier Mains jointes, uni",
      "description": "Un collier en or pur représentant deux mains jointes."
    },
    "es": {
      "title": "Collar Manos unidas, liso",
      "description": "Un collar de oro puro con dos manos unidas."
    },
    "ja": {
      "title": "握り合う手のネックレス（プレーン）",
      "description": "二つの手が重なる純金のネックレス。"
    },
    "metal": {
      "fr": "Or pur",
      "es": "Oro puro",
      "ja": "純金"
    },
    "stones": null
  },
  "artisan-38752": {
    "en": "Serpent ring",
    "fr": {
      "title": "Bague Serpent",
      "description": "Une bague serpent en or 18 carats, sertie de saphirs et de diamants."
    },
    "es": {
      "title": "Anillo Serpiente",
      "description": "Un anillo de serpiente de oro de 18 quilates, engastado con zafiros y diamantes."
    },
    "ja": {
      "title": "サーペントのリング",
      "description": "サファイアとダイヤモンドをあしらった、18Kゴールドの蛇のリング。"
    },
    "metal": {
      "fr": "Or 18 carats",
      "es": "Oro de 18 quilates",
      "ja": "18Kゴールド"
    },
    "stones": {
      "fr": "Saphir, diamant",
      "es": "Zafiro, diamante",
      "ja": "サファイア、ダイヤモンド"
    }
  },
  "artisan-44794": {
    "en": "Tiger brooch",
    "fr": {
      "title": "Broche Tigre",
      "description": "Une broche tigre en or, sertie de saphirs, de céramique, d'onyx noir et de diamants."
    },
    "es": {
      "title": "Broche Tigre",
      "description": "Un broche de tigre de oro, engastado con zafiros, cerámica, ónix negro y diamantes."
    },
    "ja": {
      "title": "タイガーのブローチ",
      "description": "サファイア、セラミック、ブラックオニキス、ダイヤモンドをあしらった、ゴールドの虎のブローチ。"
    },
    "metal": {
      "fr": "Or",
      "es": "Oro",
      "ja": "ゴールド"
    },
    "stones": {
      "fr": "Saphir, céramique, onyx noir, diamant",
      "es": "Zafiro, cerámica, ónix negro, diamante",
      "ja": "サファイア、セラミック、ブラックオニキス、ダイヤモンド"
    }
  },
  "artisan-38281": {
    "en": "Flying elephant brooch",
    "fr": {
      "title": "Broche Éléphant volant",
      "description": "Une broche éléphant en or, sertie de topaze, d'améthyste et de diamants."
    },
    "es": {
      "title": "Broche Elefante volador",
      "description": "Un broche de elefante de oro, engastado con topacio, amatista y diamantes."
    },
    "ja": {
      "title": "空飛ぶ象のブローチ",
      "description": "トパーズ、アメジスト、ダイヤモンドをあしらった、ゴールドの象のブローチ。"
    },
    "metal": {
      "fr": "Or",
      "es": "Oro",
      "ja": "ゴールド"
    },
    "stones": {
      "fr": "Topaze, améthyste, diamant",
      "es": "Topacio, amatista, diamante",
      "ja": "トパーズ、アメジスト、ダイヤモンド"
    }
  },
  "artisan-29171": {
    "en": "Ginkgo leaf open bangle",
    "fr": {
      "title": "Bracelet jonc ouvert Feuilles de ginkgo",
      "description": "Un bracelet jonc ouvert en or 18 carats, orné de feuilles de ginkgo serties de diamants."
    },
    "es": {
      "title": "Brazalete abierto Hojas de ginkgo",
      "description": "Un brazalete abierto de oro de 18 quilates con hojas de ginkgo engastadas con diamantes."
    },
    "ja": {
      "title": "銀杏の葉のオープンバングル",
      "description": "ダイヤモンドをあしらった銀杏の葉の、18Kゴールドのオープンバングル。"
    },
    "metal": {
      "fr": "Or 18 carats",
      "es": "Oro de 18 quilates",
      "ja": "18Kゴールド"
    },
    "stones": {
      "fr": "Diamant",
      "es": "Diamante",
      "ja": "ダイヤモンド"
    }
  },
  "artisan-38753": {
    "en": "Serpent rose brooch",
    "fr": {
      "title": "Broche Serpent et rose",
      "description": "Une broche en or représentant un serpent et une rose, sertie de nacre blanche, d'onyx noir et de diamants."
    },
    "es": {
      "title": "Broche Serpiente y rosa",
      "description": "Un broche de oro con una serpiente y una rosa, engastado con nácar blanco, ónix negro y diamantes."
    },
    "ja": {
      "title": "蛇とバラのブローチ",
      "description": "白蝶貝、ブラックオニキス、ダイヤモンドをあしらった、蛇とバラのゴールドのブローチ。"
    },
    "metal": {
      "fr": "Or",
      "es": "Oro",
      "ja": "ゴールド"
    },
    "stones": {
      "fr": "Nacre blanche, onyx noir, diamant",
      "es": "Nácar blanco, ónix negro, diamante",
      "ja": "白蝶貝、ブラックオニキス、ダイヤモンド"
    }
  },
  "artisan-43172": {
    "en": "Stallion ring",
    "fr": {
      "title": "Bague Étalon",
      "description": "Une bague cheval en or, sertie de saphirs, d'onyx noir et de diamants."
    },
    "es": {
      "title": "Anillo Semental",
      "description": "Un anillo de caballo de oro, engastado con zafiros, ónix negro y diamantes."
    },
    "ja": {
      "title": "スタリオンのリング",
      "description": "サファイア、ブラックオニキス、ダイヤモンドをあしらった、ゴールドの馬のリング。"
    },
    "metal": {
      "fr": "Or",
      "es": "Oro",
      "ja": "ゴールド"
    },
    "stones": {
      "fr": "Saphir, onyx noir, diamant",
      "es": "Zafiro, ónix negro, diamante",
      "ja": "サファイア、ブラックオニキス、ダイヤモンド"
    }
  },
  "artisan-38787": {
    "en": "Serpent earrings",
    "fr": {
      "title": "Boucles d'oreilles Serpent",
      "description": "Des boucles d'oreilles serpent en or 18 carats, serties de saphirs et de diamants."
    },
    "es": {
      "title": "Pendientes Serpiente",
      "description": "Pendientes de serpiente de oro de 18 quilates, engastados con zafiros y diamantes."
    },
    "ja": {
      "title": "サーペントのイヤリング",
      "description": "サファイアとダイヤモンドをあしらった、18Kゴールドの蛇のイヤリング。"
    },
    "metal": {
      "fr": "Or 18 carats",
      "es": "Oro de 18 quilates",
      "ja": "18Kゴールド"
    },
    "stones": {
      "fr": "Saphir, diamant",
      "es": "Zafiro, diamante",
      "ja": "サファイア、ダイヤモンド"
    }
  },
  "artisan-33243": {
    "en": "Ginkgo leaf ring",
    "fr": {
      "title": "Bague Feuille de ginkgo",
      "description": "Une bague feuille de ginkgo en or, sertie de diamants."
    },
    "es": {
      "title": "Anillo Hoja de ginkgo",
      "description": "Un anillo de hoja de ginkgo de oro, engastado con diamantes."
    },
    "ja": {
      "title": "銀杏の葉のリング",
      "description": "ダイヤモンドをあしらった、ゴールドの銀杏の葉のリング。"
    },
    "metal": {
      "fr": "Or",
      "es": "Oro",
      "ja": "ゴールド"
    },
    "stones": {
      "fr": "Diamant",
      "es": "Diamante",
      "ja": "ダイヤモンド"
    }
  },
  "artisan-33244": {
    "en": "Ginkgo leaf necklace",
    "fr": {
      "title": "Collier Feuille de ginkgo",
      "description": "Un collier feuille de ginkgo en or, serti de diamants."
    },
    "es": {
      "title": "Collar Hoja de ginkgo",
      "description": "Un collar de hoja de ginkgo de oro, engastado con diamantes."
    },
    "ja": {
      "title": "銀杏の葉のネックレス",
      "description": "ダイヤモンドをあしらった、ゴールドの銀杏の葉のネックレス。"
    },
    "metal": {
      "fr": "Or",
      "es": "Oro",
      "ja": "ゴールド"
    },
    "stones": {
      "fr": "Diamant",
      "es": "Diamante",
      "ja": "ダイヤモンド"
    }
  },
  "artisan-33044": {
    "en": "Ginkgo leaf collar necklace",
    "fr": {
      "title": "Collier ras de cou Feuille de ginkgo",
      "description": "Un collier ras de cou en or 18 carats orné d'une feuille de ginkgo, serti de diamants."
    },
    "es": {
      "title": "Gargantilla Hoja de ginkgo",
      "description": "Una gargantilla de oro de 18 quilates con una hoja de ginkgo, engastada con diamantes."
    },
    "ja": {
      "title": "銀杏の葉のカラーネックレス",
      "description": "ダイヤモンドをあしらった、銀杏の葉の18Kゴールドのカラーネックレス。"
    },
    "metal": {
      "fr": "Or 18 carats",
      "es": "Oro de 18 quilates",
      "ja": "18Kゴールド"
    },
    "stones": {
      "fr": "Diamant",
      "es": "Diamante",
      "ja": "ダイヤモンド"
    }
  },
  "ancient-38255": {
    "en": "Antique silver coin pendant with emerald",
    "fr": {
      "title": "Pendentif pièce d'argent ancienne et émeraude",
      "description": "Un pendentif en or qui tient une pièce d'argent ancienne, avec une émeraude."
    },
    "es": {
      "title": "Colgante de moneda antigua de plata con esmeralda",
      "description": "Un colgante de oro que sostiene una moneda antigua de plata, con una esmeralda."
    },
    "ja": {
      "title": "アンティーク銀貨とエメラルドのペンダント",
      "description": "アンティークの銀貨をゴールドで留め、エメラルドをあしらったペンダント。"
    },
    "metal": {
      "fr": "Or",
      "es": "Oro",
      "ja": "ゴールド"
    },
    "stones": {
      "fr": "Pièce d'argent ancienne, émeraude",
      "es": "Moneda antigua de plata, esmeralda",
      "ja": "アンティークの銀貨、エメラルド"
    }
  },
  "ancient-49268": {
    "en": "Antique silver coin earrings with emerald",
    "fr": {
      "title": "Boucles d'oreilles pièces d'argent anciennes et émeraudes",
      "description": "Des boucles d'oreilles en or qui tiennent des pièces d'argent anciennes, avec des émeraudes."
    },
    "es": {
      "title": "Pendientes de monedas antiguas de plata con esmeraldas",
      "description": "Pendientes de oro que sostienen monedas antiguas de plata, con esmeraldas."
    },
    "ja": {
      "title": "アンティーク銀貨とエメラルドのイヤリング",
      "description": "アンティークの銀貨をゴールドで留め、エメラルドをあしらったイヤリング。"
    },
    "metal": {
      "fr": "Or",
      "es": "Oro",
      "ja": "ゴールド"
    },
    "stones": {
      "fr": "Pièce d'argent ancienne, émeraude",
      "es": "Moneda antigua de plata, esmeralda",
      "ja": "アンティークの銀貨、エメラルド"
    }
  },
  "attitude-27237": {
    "en": "Smiling face earrings",
    "fr": {
      "title": "Boucles d'oreilles Visage souriant",
      "description": "Des boucles d'oreilles visage souriant en or jaune 18 carats, serties de diamants et d'onyx noir."
    },
    "es": {
      "title": "Pendientes Cara sonriente",
      "description": "Pendientes de cara sonriente de oro amarillo de 18 quilates, engastados con diamantes y ónix negro."
    },
    "ja": {
      "title": "スマイリーフェイスのイヤリング",
      "description": "ダイヤモンドとブラックオニキスをあしらった、18Kイエローゴールドのスマイリーフェイスのイヤリング。"
    },
    "metal": {
      "fr": "Or jaune 18 carats",
      "es": "Oro amarillo de 18 quilates",
      "ja": "18Kイエローゴールド"
    },
    "stones": {
      "fr": "Diamant, onyx noir",
      "es": "Diamante, ónix negro",
      "ja": "ダイヤモンド、ブラックオニキス"
    }
  },
  "classic-48770": {
    "en": "Laughing face pendant with diamond",
    "fr": {
      "title": "Pendentif Visage rieur avec diamant",
      "description": "Un pendentif visage rieur en or pur, serti de diamants."
    },
    "es": {
      "title": "Colgante Cara risueña con diamante",
      "description": "Un colgante de cara risueña de oro puro, engastado con diamantes."
    },
    "ja": {
      "title": "笑顔のペンダント（ダイヤモンド付き）",
      "description": "ダイヤモンドをあしらった、純金の笑顔のペンダント。"
    },
    "metal": {
      "fr": "Or pur",
      "es": "Oro puro",
      "ja": "純金"
    },
    "stones": {
      "fr": "Diamant",
      "es": "Diamante",
      "ja": "ダイヤモンド"
    }
  },
  "classic-48769": {
    "en": "Laughing face pendant",
    "fr": {
      "title": "Pendentif Visage rieur",
      "description": "Un pendentif visage rieur en or pur."
    },
    "es": {
      "title": "Colgante Cara risueña",
      "description": "Un colgante de cara risueña de oro puro."
    },
    "ja": {
      "title": "笑顔のペンダント",
      "description": "純金の笑顔のペンダント。"
    },
    "metal": {
      "fr": "Or pur",
      "es": "Oro puro",
      "ja": "純金"
    },
    "stones": null
  },
  "classic-47896": {
    "en": "Green agate necklace",
    "fr": {
      "title": "Collier agate verte",
      "description": "Un collier en or pur serti d'agate verte."
    },
    "es": {
      "title": "Collar de ágata verde",
      "description": "Un collar de oro puro engastado con ágata verde."
    },
    "ja": {
      "title": "グリーンアゲートのネックレス",
      "description": "グリーンアゲートをあしらった純金のネックレス。"
    },
    "metal": {
      "fr": "Or pur",
      "es": "Oro puro",
      "ja": "純金"
    },
    "stones": {
      "fr": "Agate verte",
      "es": "Ágata verde",
      "ja": "グリーンアゲート"
    }
  },
  "classic-50295": {
    "en": "Diamond ring",
    "fr": {
      "title": "Bague diamant",
      "description": "Une bague en or pur sertie de diamants."
    },
    "es": {
      "title": "Anillo de diamantes",
      "description": "Un anillo de oro puro engastado con diamantes."
    },
    "ja": {
      "title": "ダイヤモンドのリング",
      "description": "ダイヤモンドをあしらった純金のリング。"
    },
    "metal": {
      "fr": "Or pur",
      "es": "Oro puro",
      "ja": "純金"
    },
    "stones": {
      "fr": "Diamant",
      "es": "Diamante",
      "ja": "ダイヤモンド"
    }
  },
  "classic-49207": {
    "en": "Diamond earrings",
    "fr": {
      "title": "Boucles d'oreilles diamant",
      "description": "Des boucles d'oreilles en or pur serties de diamants."
    },
    "es": {
      "title": "Pendientes de diamantes",
      "description": "Pendientes de oro puro engastados con diamantes."
    },
    "ja": {
      "title": "ダイヤモンドのイヤリング",
      "description": "ダイヤモンドをあしらった純金のイヤリング。"
    },
    "metal": {
      "fr": "Or pur",
      "es": "Oro puro",
      "ja": "純金"
    },
    "stones": {
      "fr": "Diamant",
      "es": "Diamante",
      "ja": "ダイヤモンド"
    }
  },
  "classic-48836": {
    "en": "Pure gold earrings",
    "fr": {
      "title": "Boucles d'oreilles en or pur",
      "description": "Des boucles d'oreilles en or pur."
    },
    "es": {
      "title": "Pendientes de oro puro",
      "description": "Pendientes de oro puro."
    },
    "ja": {
      "title": "純金のイヤリング",
      "description": "純金のイヤリング。"
    },
    "metal": {
      "fr": "Or pur",
      "es": "Oro puro",
      "ja": "純金"
    },
    "stones": null
  },
  "classic-45735": {
    "en": "Gold bean necklace",
    "fr": {
      "title": "Collier Grains d'or",
      "description": "Un collier en or pur de petits grains d'or, serti de diamants."
    },
    "es": {
      "title": "Collar Granos de oro",
      "description": "Un collar de oro puro con pequeños granos de oro, engastado con diamantes."
    },
    "ja": {
      "title": "ゴールドビーンズのネックレス",
      "description": "小さな金の粒をつなげた純金のネックレス。ダイヤモンドをあしらっています。"
    },
    "metal": {
      "fr": "Or pur",
      "es": "Oro puro",
      "ja": "純金"
    },
    "stones": {
      "fr": "Diamant",
      "es": "Diamante",
      "ja": "ダイヤモンド"
    }
  },
  "classic-46997": {
    "en": "Little perfection necklace",
    "fr": {
      "title": "Collier Petite perfection",
      "description": "Un collier en or pur avec un pendentif en forme de perle d'or ronde."
    },
    "es": {
      "title": "Collar Pequeña perfección",
      "description": "Un collar de oro puro con un colgante de cuenta de oro redonda."
    },
    "ja": {
      "title": "小円満のネックレス",
      "description": "丸い金のビーズをペンダントにした純金のネックレス。"
    },
    "metal": {
      "fr": "Or pur",
      "es": "Oro puro",
      "ja": "純金"
    },
    "stones": null
  },
  "classic-49327": {
    "en": "Horse leads the way red cord bracelet",
    "fr": {
      "title": "Bracelet cordon rouge Le cheval ouvre la voie",
      "description": "Un bracelet à cordon rouge avec un cheval en or pur, serti de diamants."
    },
    "es": {
      "title": "Pulsera de cordón rojo El caballo abre el camino",
      "description": "Una pulsera de cordón rojo con un caballo de oro puro, engastado con diamantes."
    },
    "ja": {
      "title": "一馬当先の赤い紐のブレスレット",
      "description": "ダイヤモンドをあしらった純金の馬をあしらった、赤い紐のブレスレット。"
    },
    "metal": {
      "fr": "Or pur",
      "es": "Oro puro",
      "ja": "純金"
    },
    "stones": {
      "fr": "Diamant",
      "es": "Diamante",
      "ja": "ダイヤモンド"
    }
  },
  "classic-49301": {
    "en": "Emerald pinky ring",
    "fr": {
      "title": "Bague de petit doigt émeraude",
      "description": "Une bague de petit doigt en or pur, sertie d'une émeraude et de diamants."
    },
    "es": {
      "title": "Anillo meñique de esmeralda",
      "description": "Un anillo meñique de oro puro, engastado con una esmeralda y diamantes."
    },
    "ja": {
      "title": "エメラルドのピンキーリング",
      "description": "エメラルドとダイヤモンドをあしらった、純金のピンキーリング。"
    },
    "metal": {
      "fr": "Or pur",
      "es": "Oro puro",
      "ja": "純金"
    },
    "stones": {
      "fr": "Émeraude, diamant",
      "es": "Esmeralda, diamante",
      "ja": "エメラルド、ダイヤモンド"
    }
  },
  "classic-49305": {
    "en": "Tiger plaque necklace with tiger's eye",
    "fr": {
      "title": "Collier plaque Tigre à l'œil-de-tigre",
      "description": "Un collier en or pur avec une plaque tigre, serti d'œil-de-tigre et de diamants."
    },
    "es": {
      "title": "Collar de placa Tigre con ojo de tigre",
      "description": "Un collar de oro puro con una placa de tigre, engastado con ojo de tigre y diamantes."
    },
    "ja": {
      "title": "タイガーアイのタイガープレートネックレス",
      "description": "タイガーアイとダイヤモンドをあしらった、純金のタイガープレートネックレス。"
    },
    "metal": {
      "fr": "Or pur",
      "es": "Oro puro",
      "ja": "純金"
    },
    "stones": {
      "fr": "Œil-de-tigre, diamant",
      "es": "Ojo de tigre, diamante",
      "ja": "タイガーアイ、ダイヤモンド"
    }
  },
  "classic-47004": {
    "en": "Wealth rolling in necklace",
    "fr": {
      "title": "Collier Fortune qui roule",
      "description": "Un collier en or pur."
    },
    "es": {
      "title": "Collar Riqueza que fluye",
      "description": "Un collar de oro puro."
    },
    "ja": {
      "title": "財源滾滾のネックレス",
      "description": "純金のネックレス。"
    },
    "metal": {
      "fr": "Or pur",
      "es": "Oro puro",
      "ja": "純金"
    },
    "stones": null
  },
  "classic-48525": {
    "en": "Tiger plaque earrings",
    "fr": {
      "title": "Boucles d'oreilles plaque Tigre",
      "description": "Des boucles d'oreilles en or pur à plaque tigre, serties de diamants."
    },
    "es": {
      "title": "Pendientes de placa Tigre",
      "description": "Pendientes de oro puro con placa de tigre, engastados con diamantes."
    },
    "ja": {
      "title": "タイガープレートのイヤリング",
      "description": "ダイヤモンドをあしらった、純金のタイガープレートのイヤリング。"
    },
    "metal": {
      "fr": "Or pur",
      "es": "Oro puro",
      "ja": "純金"
    },
    "stones": {
      "fr": "Diamant",
      "es": "Diamante",
      "ja": "ダイヤモンド"
    }
  },
  "classic-45849": {
    "en": "Tiger stripe collar necklace",
    "fr": {
      "title": "Collier ras de cou Rayures de tigre",
      "description": "Un collier ras de cou en or pur au motif de rayures de tigre."
    },
    "es": {
      "title": "Gargantilla Rayas de tigre",
      "description": "Una gargantilla de oro puro con un patrón de rayas de tigre."
    },
    "ja": {
      "title": "タイガーストライプのカラーネックレス",
      "description": "虎の縞模様をあしらった、純金のカラーネックレス。"
    },
    "metal": {
      "fr": "Or pur",
      "es": "Oro puro",
      "ja": "純金"
    },
    "stones": null
  },
  "classic-47841": {
    "en": "Eight directions of wealth stud earrings",
    "fr": {
      "title": "Clous d'oreilles Les huit directions de la fortune",
      "description": "Des clous d'oreilles en or pur, sertis de diamants."
    },
    "es": {
      "title": "Pendientes de botón Las ocho direcciones de la riqueza",
      "description": "Pendientes de botón de oro puro, engastados con diamantes."
    },
    "ja": {
      "title": "八方来財のスタッドピアス",
      "description": "ダイヤモンドをあしらった、純金のスタッドピアス。"
    },
    "metal": {
      "fr": "Or pur",
      "es": "Oro puro",
      "ja": "純金"
    },
    "stones": {
      "fr": "Diamant",
      "es": "Diamante",
      "ja": "ダイヤモンド"
    }
  },
  "classic-49227": {
    "en": "Ruby, sapphire and emerald bracelet",
    "fr": {
      "title": "Bracelet rubis, saphir et émeraude",
      "description": "Un bracelet en or pur serti de rubis, de saphir et d'émeraude."
    },
    "es": {
      "title": "Pulsera de rubí, zafiro y esmeralda",
      "description": "Una pulsera de oro puro engastada con rubí, zafiro y esmeralda."
    },
    "ja": {
      "title": "ルビー、サファイア、エメラルドのブレスレット",
      "description": "ルビー、サファイア、エメラルドをあしらった純金のブレスレット。"
    },
    "metal": {
      "fr": "Or pur",
      "es": "Oro puro",
      "ja": "純金"
    },
    "stones": {
      "fr": "Rubis, saphir, émeraude",
      "es": "Rubí, zafiro, esmeralda",
      "ja": "ルビー、サファイア、エメラルド"
    }
  },
  "classic-49617": {
    "en": "Pure gold earrings, second design",
    "fr": {
      "title": "Boucles d'oreilles en or pur, second modèle",
      "description": "Des boucles d'oreilles en or pur."
    },
    "es": {
      "title": "Pendientes de oro puro, segundo diseño",
      "description": "Pendientes de oro puro."
    },
    "ja": {
      "title": "純金のイヤリング（第2のデザイン）",
      "description": "純金のイヤリング。"
    },
    "metal": {
      "fr": "Or pur",
      "es": "Oro puro",
      "ja": "純金"
    },
    "stones": null
  },
  "classic-48535": {
    "en": "Tiger plaque necklace",
    "fr": {
      "title": "Collier plaque Tigre",
      "description": "Un collier en or pur avec une plaque tigre, serti d'œil-de-tigre."
    },
    "es": {
      "title": "Collar de placa Tigre",
      "description": "Un collar de oro puro con una placa de tigre, engastado con ojo de tigre."
    },
    "ja": {
      "title": "タイガープレートのネックレス",
      "description": "タイガーアイをあしらった、純金のタイガープレートのネックレス。"
    },
    "metal": {
      "fr": "Or pur",
      "es": "Oro puro",
      "ja": "純金"
    },
    "stones": {
      "fr": "Œil-de-tigre",
      "es": "Ojo de tigre",
      "ja": "タイガーアイ"
    }
  },
  "classic-48753": {
    "en": "Pure gold ring",
    "fr": {
      "title": "Bague en or pur",
      "description": "Une bague en or pur."
    },
    "es": {
      "title": "Anillo de oro puro",
      "description": "Un anillo de oro puro."
    },
    "ja": {
      "title": "純金のリング",
      "description": "純金のリング。"
    },
    "metal": {
      "fr": "Or pur",
      "es": "Oro puro",
      "ja": "純金"
    },
    "stones": null
  },
  "classic-47861": {
    "en": "Gold magnet necklace",
    "fr": {
      "title": "Collier Aimant d'or",
      "description": "Un collier en or pur serti de diamants."
    },
    "es": {
      "title": "Collar Imán de oro",
      "description": "Un collar de oro puro engastado con diamantes."
    },
    "ja": {
      "title": "吸金石のネックレス",
      "description": "ダイヤモンドをあしらった純金のネックレス。"
    },
    "metal": {
      "fr": "Or pur",
      "es": "Oro puro",
      "ja": "純金"
    },
    "stones": {
      "fr": "Diamant",
      "es": "Diamante",
      "ja": "ダイヤモンド"
    }
  },
  "classic-44679": {
    "en": "Tiger stripe ceramic necklace",
    "fr": {
      "title": "Collier céramique Rayures de tigre",
      "description": "Un collier en or serti de céramique et de diamants."
    },
    "es": {
      "title": "Collar de cerámica Rayas de tigre",
      "description": "Un collar de oro engastado con cerámica y diamantes."
    },
    "ja": {
      "title": "タイガーストライプのセラミックネックレス",
      "description": "セラミックとダイヤモンドをあしらったゴールドのネックレス。"
    },
    "metal": {
      "fr": "Or",
      "es": "Oro",
      "ja": "ゴールド"
    },
    "stones": {
      "fr": "Céramique, diamant",
      "es": "Cerámica, diamante",
      "ja": "セラミック、ダイヤモンド"
    }
  },
  "classic-44694": {
    "en": "Tiger stripe black onyx ring",
    "fr": {
      "title": "Bague onyx noir Rayures de tigre",
      "description": "Une bague en or 18 carats sertie de diamants et d'onyx noir."
    },
    "es": {
      "title": "Anillo de ónix negro Rayas de tigre",
      "description": "Un anillo de oro de 18 quilates engastado con diamantes y ónix negro."
    },
    "ja": {
      "title": "タイガーストライプのブラックオニキスリング",
      "description": "ダイヤモンドとブラックオニキスをあしらった18Kゴールドのリング。"
    },
    "metal": {
      "fr": "Or 18 carats",
      "es": "Oro de 18 quilates",
      "ja": "18Kゴールド"
    },
    "stones": {
      "fr": "Diamant, onyx noir",
      "es": "Diamante, ónix negro",
      "ja": "ダイヤモンド、ブラックオニキス"
    }
  },
  "classic-45194": {
    "en": "Tiger bracelet",
    "fr": {
      "title": "Bracelet Tigre",
      "description": "Un bracelet tigre en or, serti de saphirs, de céramique et de diamants."
    },
    "es": {
      "title": "Pulsera Tigre",
      "description": "Una pulsera de tigre de oro, engastada con zafiros, cerámica y diamantes."
    },
    "ja": {
      "title": "タイガーのブレスレット",
      "description": "サファイア、セラミック、ダイヤモンドをあしらった、ゴールドの虎のブレスレット。"
    },
    "metal": {
      "fr": "Or",
      "es": "Oro",
      "ja": "ゴールド"
    },
    "stones": {
      "fr": "Saphir, céramique, diamant",
      "es": "Zafiro, cerámica, diamante",
      "ja": "サファイア、セラミック、ダイヤモンド"
    }
  },
  "classic-44037": {
    "en": "Tiger stripe ceramic ring",
    "fr": {
      "title": "Bague céramique Rayures de tigre",
      "description": "Une bague en or sertie de saphirs, de céramique et de diamants."
    },
    "es": {
      "title": "Anillo de cerámica Rayas de tigre",
      "description": "Un anillo de oro engastado con zafiros, cerámica y diamantes."
    },
    "ja": {
      "title": "タイガーストライプのセラミックリング",
      "description": "サファイア、セラミック、ダイヤモンドをあしらったゴールドのリング。"
    },
    "metal": {
      "fr": "Or",
      "es": "Oro",
      "ja": "ゴールド"
    },
    "stones": {
      "fr": "Saphir, céramique, diamant",
      "es": "Zafiro, cerámica, diamante",
      "ja": "サファイア、セラミック、ダイヤモンド"
    }
  },
  "classic-40175": {
    "en": "Black onyx and enamel necklace",
    "fr": {
      "title": "Collier onyx noir et émail",
      "description": "Un collier en or serti d'onyx noir, d'émail et de diamants."
    },
    "es": {
      "title": "Collar de ónix negro y esmalte",
      "description": "Un collar de oro engastado con ónix negro, esmalte y diamantes."
    },
    "ja": {
      "title": "ブラックオニキスとエナメルのネックレス",
      "description": "ブラックオニキス、エナメル、ダイヤモンドをあしらったゴールドのネックレス。"
    },
    "metal": {
      "fr": "Or",
      "es": "Oro",
      "ja": "ゴールド"
    },
    "stones": {
      "fr": "Onyx noir, émail, diamant",
      "es": "Ónix negro, esmalte, diamante",
      "ja": "ブラックオニキス、エナメル、ダイヤモンド"
    }
  },
  "classic-37127": {
    "en": "Black onyx and diamond ring",
    "fr": {
      "title": "Bague onyx noir et diamant",
      "description": "Une bague en or blanc 18 carats sertie d'onyx noir et de diamants."
    },
    "es": {
      "title": "Anillo de ónix negro y diamantes",
      "description": "Un anillo de oro blanco de 18 quilates engastado con ónix negro y diamantes."
    },
    "ja": {
      "title": "ブラックオニキスとダイヤモンドのリング",
      "description": "ブラックオニキスとダイヤモンドをあしらった18Kホワイトゴールドのリング。"
    },
    "metal": {
      "fr": "Or blanc 18 carats",
      "es": "Oro blanco de 18 quilates",
      "ja": "18Kホワイトゴールド"
    },
    "stones": {
      "fr": "Onyx noir, diamant",
      "es": "Ónix negro, diamante",
      "ja": "ブラックオニキス、ダイヤモンド"
    }
  },
  "classic-38901": {
    "en": "Topaz and crystal brooch",
    "fr": {
      "title": "Broche topaze et cristal",
      "description": "Une broche sertie de topaze, de cristal de roche, d'onyx noir et de diamants."
    },
    "es": {
      "title": "Broche de topacio y cristal",
      "description": "Un broche engastado con topacio, cristal de roca, ónix negro y diamantes."
    },
    "ja": {
      "title": "トパーズと水晶のブローチ",
      "description": "トパーズ、水晶、ブラックオニキス、ダイヤモンドをあしらったブローチ。"
    },
    "metal": {
      "fr": "Or",
      "es": "Oro",
      "ja": "ゴールド"
    },
    "stones": {
      "fr": "Topaze, cristal de roche, onyx noir, diamant",
      "es": "Topacio, cristal de roca, ónix negro, diamante",
      "ja": "トパーズ、水晶、ブラックオニキス、ダイヤモンド"
    }
  },
  "classic-42928": {
    "en": "Emerald, black onyx and diamond ring",
    "fr": {
      "title": "Bague émeraude, onyx noir et diamant",
      "description": "Une bague sertie d'émeraudes, d'onyx noir et de diamants."
    },
    "es": {
      "title": "Anillo de esmeralda, ónix negro y diamantes",
      "description": "Un anillo engastado con esmeraldas, ónix negro y diamantes."
    },
    "ja": {
      "title": "エメラルド、ブラックオニキス、ダイヤモンドのリング",
      "description": "エメラルド、ブラックオニキス、ダイヤモンドをあしらったリング。"
    },
    "metal": {
      "fr": "Or",
      "es": "Oro",
      "ja": "ゴールド"
    },
    "stones": {
      "fr": "Émeraude, onyx noir, diamant",
      "es": "Esmeralda, ónix negro, diamante",
      "ja": "エメラルド、ブラックオニキス、ダイヤモンド"
    }
  },
  "classic-47837": {
    "en": "Sapphire and ceramic stud earrings",
    "fr": {
      "title": "Clous d'oreilles saphir et céramique",
      "description": "Des clous d'oreilles en or 18 carats sertis de saphirs, de céramique et de diamants."
    },
    "es": {
      "title": "Pendientes de botón de zafiro y cerámica",
      "description": "Pendientes de botón de oro de 18 quilates, engastados con zafiros, cerámica y diamantes."
    },
    "ja": {
      "title": "サファイアとセラミックのスタッドピアス",
      "description": "サファイア、セラミック、ダイヤモンドをあしらった18Kゴールドのスタッドピアス。"
    },
    "metal": {
      "fr": "Or 18 carats",
      "es": "Oro de 18 quilates",
      "ja": "18Kゴールド"
    },
    "stones": {
      "fr": "Saphir, céramique, diamant",
      "es": "Zafiro, cerámica, diamante",
      "ja": "サファイア、セラミック、ダイヤモンド"
    }
  },
  "classic-48880": {
    "en": "Horse zodiac pendant",
    "fr": {
      "title": "Pendentif zodiaque Cheval",
      "description": "Un pendentif en or pur représentant le cheval, signe du zodiaque chinois, serti de diamants."
    },
    "es": {
      "title": "Colgante del zodiaco Caballo",
      "description": "Un colgante de oro puro del caballo, signo del zodiaco chino, engastado con diamantes."
    },
    "ja": {
      "title": "馬の干支ペンダント",
      "description": "中国の十二支の馬をかたどった純金のペンダント。ダイヤモンドをあしらっています。"
    },
    "metal": {
      "fr": "Or pur",
      "es": "Oro puro",
      "ja": "純金"
    },
    "stones": {
      "fr": "Diamant",
      "es": "Diamante",
      "ja": "ダイヤモンド"
    }
  },
  "classic-48881": {
    "en": "Rat zodiac pendant",
    "fr": {
      "title": "Pendentif zodiaque Rat",
      "description": "Un pendentif en or pur représentant le rat, signe du zodiaque chinois, serti de diamants."
    },
    "es": {
      "title": "Colgante del zodiaco Rata",
      "description": "Un colgante de oro puro de la rata, signo del zodiaco chino, engastado con diamantes."
    },
    "ja": {
      "title": "鼠の干支ペンダント",
      "description": "中国の十二支の鼠をかたどった純金のペンダント。ダイヤモンドをあしらっています。"
    },
    "metal": {
      "fr": "Or pur",
      "es": "Oro puro",
      "ja": "純金"
    },
    "stones": {
      "fr": "Diamant",
      "es": "Diamante",
      "ja": "ダイヤモンド"
    }
  },
  "classic-48882": {
    "en": "Ox zodiac pendant",
    "fr": {
      "title": "Pendentif zodiaque Bœuf",
      "description": "Un pendentif en or pur représentant le bœuf, signe du zodiaque chinois, serti de diamants."
    },
    "es": {
      "title": "Colgante del zodiaco Buey",
      "description": "Un colgante de oro puro del buey, signo del zodiaco chino, engastado con diamantes."
    },
    "ja": {
      "title": "牛の干支ペンダント",
      "description": "中国の十二支の牛をかたどった純金のペンダント。ダイヤモンドをあしらっています。"
    },
    "metal": {
      "fr": "Or pur",
      "es": "Oro puro",
      "ja": "純金"
    },
    "stones": {
      "fr": "Diamant",
      "es": "Diamante",
      "ja": "ダイヤモンド"
    }
  },
  "classic-48883": {
    "en": "Tiger zodiac pendant",
    "fr": {
      "title": "Pendentif zodiaque Tigre",
      "description": "Un pendentif en or pur représentant le tigre, signe du zodiaque chinois, serti de diamants."
    },
    "es": {
      "title": "Colgante del zodiaco Tigre",
      "description": "Un colgante de oro puro del tigre, signo del zodiaco chino, engastado con diamantes."
    },
    "ja": {
      "title": "虎の干支ペンダント",
      "description": "中国の十二支の虎をかたどった純金のペンダント。ダイヤモンドをあしらっています。"
    },
    "metal": {
      "fr": "Or pur",
      "es": "Oro puro",
      "ja": "純金"
    },
    "stones": {
      "fr": "Diamant",
      "es": "Diamante",
      "ja": "ダイヤモンド"
    }
  },
  "classic-48884": {
    "en": "Dragon zodiac pendant",
    "fr": {
      "title": "Pendentif zodiaque Dragon",
      "description": "Un pendentif en or pur représentant le dragon, signe du zodiaque chinois, serti de diamants."
    },
    "es": {
      "title": "Colgante del zodiaco Dragón",
      "description": "Un colgante de oro puro del dragón, signo del zodiaco chino, engastado con diamantes."
    },
    "ja": {
      "title": "龍の干支ペンダント",
      "description": "中国の十二支の龍をかたどった純金のペンダント。ダイヤモンドをあしらっています。"
    },
    "metal": {
      "fr": "Or pur",
      "es": "Oro puro",
      "ja": "純金"
    },
    "stones": {
      "fr": "Diamant",
      "es": "Diamante",
      "ja": "ダイヤモンド"
    }
  },
  "classic-48885": {
    "en": "Snake zodiac pendant",
    "fr": {
      "title": "Pendentif zodiaque Serpent",
      "description": "Un pendentif en or pur représentant le serpent, signe du zodiaque chinois, serti de diamants."
    },
    "es": {
      "title": "Colgante del zodiaco Serpiente",
      "description": "Un colgante de oro puro de la serpiente, signo del zodiaco chino, engastado con diamantes."
    },
    "ja": {
      "title": "蛇の干支ペンダント",
      "description": "中国の十二支の蛇をかたどった純金のペンダント。ダイヤモンドをあしらっています。"
    },
    "metal": {
      "fr": "Or pur",
      "es": "Oro puro",
      "ja": "純金"
    },
    "stones": {
      "fr": "Diamant",
      "es": "Diamante",
      "ja": "ダイヤモンド"
    }
  },
  "classic-48886": {
    "en": "Rabbit zodiac pendant",
    "fr": {
      "title": "Pendentif zodiaque Lapin",
      "description": "Un pendentif en or pur représentant le lapin, signe du zodiaque chinois, serti de diamants."
    },
    "es": {
      "title": "Colgante del zodiaco Conejo",
      "description": "Un colgante de oro puro del conejo, signo del zodiaco chino, engastado con diamantes."
    },
    "ja": {
      "title": "兎の干支ペンダント",
      "description": "中国の十二支の兎をかたどった純金のペンダント。ダイヤモンドをあしらっています。"
    },
    "metal": {
      "fr": "Or pur",
      "es": "Oro puro",
      "ja": "純金"
    },
    "stones": {
      "fr": "Diamant",
      "es": "Diamante",
      "ja": "ダイヤモンド"
    }
  },
  "classic-48889": {
    "en": "Goat zodiac pendant",
    "fr": {
      "title": "Pendentif zodiaque Chèvre",
      "description": "Un pendentif en or pur représentant la chèvre, signe du zodiaque chinois, serti de diamants."
    },
    "es": {
      "title": "Colgante del zodiaco Cabra",
      "description": "Un colgante de oro puro de la cabra, signo del zodiaco chino, engastado con diamantes."
    },
    "ja": {
      "title": "羊の干支ペンダント",
      "description": "中国の十二支の羊をかたどった純金のペンダント。ダイヤモンドをあしらっています。"
    },
    "metal": {
      "fr": "Or pur",
      "es": "Oro puro",
      "ja": "純金"
    },
    "stones": {
      "fr": "Diamant",
      "es": "Diamante",
      "ja": "ダイヤモンド"
    }
  },
  "classic-48890": {
    "en": "Monkey zodiac pendant",
    "fr": {
      "title": "Pendentif zodiaque Singe",
      "description": "Un pendentif en or pur représentant le singe, signe du zodiaque chinois, serti de diamants."
    },
    "es": {
      "title": "Colgante del zodiaco Mono",
      "description": "Un colgante de oro puro del mono, signo del zodiaco chino, engastado con diamantes."
    },
    "ja": {
      "title": "猿の干支ペンダント",
      "description": "中国の十二支の猿をかたどった純金のペンダント。ダイヤモンドをあしらっています。"
    },
    "metal": {
      "fr": "Or pur",
      "es": "Oro puro",
      "ja": "純金"
    },
    "stones": {
      "fr": "Diamant",
      "es": "Diamante",
      "ja": "ダイヤモンド"
    }
  },
  "classic-48891": {
    "en": "Rooster zodiac pendant",
    "fr": {
      "title": "Pendentif zodiaque Coq",
      "description": "Un pendentif en or pur représentant le coq, signe du zodiaque chinois, serti de diamants."
    },
    "es": {
      "title": "Colgante del zodiaco Gallo",
      "description": "Un colgante de oro puro del gallo, signo del zodiaco chino, engastado con diamantes."
    },
    "ja": {
      "title": "鶏の干支ペンダント",
      "description": "中国の十二支の鶏をかたどった純金のペンダント。ダイヤモンドをあしらっています。"
    },
    "metal": {
      "fr": "Or pur",
      "es": "Oro puro",
      "ja": "純金"
    },
    "stones": {
      "fr": "Diamant",
      "es": "Diamante",
      "ja": "ダイヤモンド"
    }
  },
  "classic-48892": {
    "en": "Pig zodiac pendant",
    "fr": {
      "title": "Pendentif zodiaque Cochon",
      "description": "Un pendentif en or pur représentant le cochon, signe du zodiaque chinois, serti de diamants."
    },
    "es": {
      "title": "Colgante del zodiaco Cerdo",
      "description": "Un colgante de oro puro del cerdo, signo del zodiaco chino, engastado con diamantes."
    },
    "ja": {
      "title": "豚の干支ペンダント",
      "description": "中国の十二支の豚をかたどった純金のペンダント。ダイヤモンドをあしらっています。"
    },
    "metal": {
      "fr": "Or pur",
      "es": "Oro puro",
      "ja": "純金"
    },
    "stones": {
      "fr": "Diamant",
      "es": "Diamante",
      "ja": "ダイヤモンド"
    }
  },
  "classic-48893": {
    "en": "Dog zodiac pendant",
    "fr": {
      "title": "Pendentif zodiaque Chien",
      "description": "Un pendentif en or pur représentant le chien, signe du zodiaque chinois, serti de diamants."
    },
    "es": {
      "title": "Colgante del zodiaco Perro",
      "description": "Un colgante de oro puro del perro, signo del zodiaco chino, engastado con diamantes."
    },
    "ja": {
      "title": "犬の干支ペンダント",
      "description": "中国の十二支の犬をかたどった純金のペンダント。ダイヤモンドをあしらっています。"
    },
    "metal": {
      "fr": "Or pur",
      "es": "Oro puro",
      "ja": "純金"
    },
    "stones": {
      "fr": "Diamant",
      "es": "Diamante",
      "ja": "ダイヤモンド"
    }
  },
  "lite-52091": {
    "en": "Black gold super necklace",
    "fr": {
      "title": "Super collier noir et or",
      "description": "Un collier de perles de la série Lite en pierre noire et or, en or 18 carats ou alliage."
    },
    "es": {
      "title": "Supercollar negro y oro",
      "description": "Un collar de cuentas de la serie Lite de piedra negra y dorada, en oro de 18 quilates o aleación."
    },
    "ja": {
      "title": "ブラックゴールドスーパーネックレス",
      "description": "黒金石のビーズを使ったLiteシリーズのネックレス。素材は18Kゴールドまたはアロイ。"
    },
    "metal": {
      "fr": "Or 18 carats ou alliage",
      "es": "Oro de 18 quilates o aleación",
      "ja": "18Kゴールドまたはアロイ"
    },
    "stones": {
      "fr": "Pierre noire et or",
      "es": "Piedra negra y dorada",
      "ja": "黒金石"
    }
  },
  "lite-52095": {
    "en": "Turquoise necklace in gold or alloy",
    "fr": {
      "title": "Collier turquoise en or ou alliage",
      "description": "Un collier de perles de la série Lite en turquoise, en or 18 carats ou alliage."
    },
    "es": {
      "title": "Collar de turquesa en oro o aleación",
      "description": "Un collar de cuentas de la serie Lite de turquesa, en oro de 18 quilates o aleación."
    },
    "ja": {
      "title": "ターコイズのネックレス（ゴールドまたはアロイ）",
      "description": "ターコイズのビーズを使ったLiteシリーズのネックレス。素材は18Kゴールドまたはアロイ。"
    },
    "metal": {
      "fr": "Or 18 carats ou alliage",
      "es": "Oro de 18 quilates o aleación",
      "ja": "18Kゴールドまたはアロイ"
    },
    "stones": {
      "fr": "Turquoise",
      "es": "Turquesa",
      "ja": "ターコイズ"
    }
  },
  "lite-52089": {
    "en": "Amethyst and pearl necklace",
    "fr": {
      "title": "Collier améthyste et perle",
      "description": "Un collier de perles de la série Lite en améthyste et perle, en or 18 carats."
    },
    "es": {
      "title": "Collar de amatista y perla",
      "description": "Un collar de cuentas de la serie Lite de amatista y perla, en oro de 18 quilates."
    },
    "ja": {
      "title": "アメジストとパールのネックレス",
      "description": "アメジストとパールのビーズを使ったLiteシリーズのネックレス。素材は18Kゴールド。"
    },
    "metal": {
      "fr": "Or 18 carats",
      "es": "Oro de 18 quilates",
      "ja": "18Kゴールド"
    },
    "stones": {
      "fr": "Améthyste, perle",
      "es": "Amatista, perla",
      "ja": "アメジスト、パール"
    }
  },
  "lite-52097": {
    "en": "Midnight blue lapis necklace",
    "fr": {
      "title": "Collier lapis-lazuli bleu nuit",
      "description": "Un collier de perles de la série Lite en lapis-lazuli, en or 18 carats ou alliage."
    },
    "es": {
      "title": "Collar de lapislázuli azul medianoche",
      "description": "Un collar de cuentas de la serie Lite de lapislázuli, en oro de 18 quilates o aleación."
    },
    "ja": {
      "title": "ミッドナイトブルーのラピスラズリネックレス",
      "description": "ラピスラズリのビーズを使ったLiteシリーズのネックレス。素材は18Kゴールドまたはアロイ。"
    },
    "metal": {
      "fr": "Or 18 carats ou alliage",
      "es": "Oro de 18 quilates o aleación",
      "ja": "18Kゴールドまたはアロイ"
    },
    "stones": {
      "fr": "Lapis-lazuli",
      "es": "Lapislázuli",
      "ja": "ラピスラズリ"
    }
  },
  "lite-52096": {
    "en": "Lavender blue spot stone necklace",
    "fr": {
      "title": "Collier pierre à points bleu lavande",
      "description": "Un collier de perles de la série Lite en pierre à points bleus, en or 18 carats ou alliage."
    },
    "es": {
      "title": "Collar de piedra de puntos azul lavanda",
      "description": "Un collar de cuentas de la serie Lite de piedra de puntos azules, en oro de 18 quilates o aleación."
    },
    "ja": {
      "title": "ラベンダーブルーのスポットストーンネックレス",
      "description": "ブルースポットストーンのビーズを使ったLiteシリーズのネックレス。素材は18Kゴールドまたはアロイ。"
    },
    "metal": {
      "fr": "Or 18 carats ou alliage",
      "es": "Oro de 18 quilates o aleación",
      "ja": "18Kゴールドまたはアロイ"
    },
    "stones": {
      "fr": "Pierre à points bleus",
      "es": "Piedra de puntos azules",
      "ja": "ブルースポットストーン"
    }
  },
  "lite-52015": {
    "en": "Azurite necklace",
    "fr": {
      "title": "Collier azurite",
      "description": "Un collier de perles de la série Lite en azurite, en or 18 carats."
    },
    "es": {
      "title": "Collar de azurita",
      "description": "Un collar de cuentas de la serie Lite de azurita, en oro de 18 quilates."
    },
    "ja": {
      "title": "アズライトのネックレス",
      "description": "アズライトのビーズを使ったLiteシリーズのネックレス。素材は18Kゴールド。"
    },
    "metal": {
      "fr": "Or 18 carats",
      "es": "Oro de 18 quilates",
      "ja": "18Kゴールド"
    },
    "stones": {
      "fr": "Azurite",
      "es": "Azurita",
      "ja": "アズライト"
    }
  },
  "lite-52019": {
    "en": "Marble necklace",
    "fr": {
      "title": "Collier marbre",
      "description": "Un collier de perles de la série Lite en marbre, en or 18 carats."
    },
    "es": {
      "title": "Collar de mármol",
      "description": "Un collar de cuentas de la serie Lite de mármol, en oro de 18 quilates."
    },
    "ja": {
      "title": "大理石のネックレス",
      "description": "大理石のビーズを使ったLiteシリーズのネックレス。素材は18Kゴールド。"
    },
    "metal": {
      "fr": "Or 18 carats",
      "es": "Oro de 18 quilates",
      "ja": "18Kゴールド"
    },
    "stones": {
      "fr": "Marbre",
      "es": "Mármol",
      "ja": "大理石"
    }
  },
  "lite-52541": {
    "en": "Circus yellow agate necklace",
    "fr": {
      "title": "Collier agate jaune Cirque",
      "description": "Un collier de perles de la série Lite en agate jaune, en or 18 carats ou alliage."
    },
    "es": {
      "title": "Collar de ágata amarilla Circo",
      "description": "Un collar de cuentas de la serie Lite de ágata amarilla, en oro de 18 quilates o aleación."
    },
    "ja": {
      "title": "サーカスイエローアゲートのネックレス",
      "description": "イエローアゲートのビーズを使ったLiteシリーズのネックレス。素材は18Kゴールドまたはアロイ。"
    },
    "metal": {
      "fr": "Or 18 carats ou alliage",
      "es": "Oro de 18 quilates o aleación",
      "ja": "18Kゴールドまたはアロイ"
    },
    "stones": {
      "fr": "Agate jaune",
      "es": "Ágata amarilla",
      "ja": "イエローアゲート"
    }
  },
  "lite-52477": {
    "en": "Streaky bacon stone necklace",
    "fr": {
      "title": "Collier pierre « lard strié »",
      "description": "Un collier de perles de la série Lite en pierre « lard strié », en or 18 carats ou alliage."
    },
    "es": {
      "title": "Collar de piedra «tocino veteado»",
      "description": "Un collar de cuentas de la serie Lite de piedra «tocino veteado», en oro de 18 quilates o aleación."
    },
    "ja": {
      "title": "五花肉石のネックレス",
      "description": "五花肉石のビーズを使ったLiteシリーズのネックレス。素材は18Kゴールドまたはアロイ。"
    },
    "metal": {
      "fr": "Or 18 carats ou alliage",
      "es": "Oro de 18 quilates o aleación",
      "ja": "18Kゴールドまたはアロイ"
    },
    "stones": {
      "fr": "Pierre « lard strié »",
      "es": "Piedra «tocino veteado»",
      "ja": "五花肉石"
    }
  },
  "lite-52010": {
    "en": "Turquoise necklace in 18K gold",
    "fr": {
      "title": "Collier turquoise en or 18 carats",
      "description": "Un collier de perles de la série Lite en turquoise, en or 18 carats."
    },
    "es": {
      "title": "Collar de turquesa en oro de 18 quilates",
      "description": "Un collar de cuentas de la serie Lite de turquesa, en oro de 18 quilates."
    },
    "ja": {
      "title": "ターコイズのネックレス（18Kゴールド）",
      "description": "ターコイズのビーズを使ったLiteシリーズのネックレス。素材は18Kゴールド。"
    },
    "metal": {
      "fr": "Or 18 carats",
      "es": "Oro de 18 quilates",
      "ja": "18Kゴールド"
    },
    "stones": {
      "fr": "Turquoise",
      "es": "Turquesa",
      "ja": "ターコイズ"
    }
  },
  "lite-52539": {
    "en": "Bubble bead rose quartz necklace",
    "fr": {
      "title": "Collier quartz rose perles bulles",
      "description": "Un collier de perles de la série Lite en quartz rose, en or 18 carats, alliage ou or pur."
    },
    "es": {
      "title": "Collar de cuarzo rosa con cuentas burbuja",
      "description": "Un collar de cuentas de la serie Lite de cuarzo rosa, en oro de 18 quilates, aleación u oro puro."
    },
    "ja": {
      "title": "バブルビーズのローズクォーツネックレス",
      "description": "ローズクォーツのビーズを使ったLiteシリーズのネックレス。素材は18Kゴールド、アロイ、または純金。"
    },
    "metal": {
      "fr": "Or 18 carats, alliage ou or pur",
      "es": "Oro de 18 quilates, aleación u oro puro",
      "ja": "18Kゴールド、アロイ、または純金"
    },
    "stones": {
      "fr": "Quartz rose",
      "es": "Cuarzo rosa",
      "ja": "ローズクォーツ"
    }
  },
  "lite-52017": {
    "en": "Malachite necklace",
    "fr": {
      "title": "Collier malachite",
      "description": "Un collier de perles de la série Lite en malachite, en or 18 carats."
    },
    "es": {
      "title": "Collar de malaquita",
      "description": "Un collar de cuentas de la serie Lite de malaquita, en oro de 18 quilates."
    },
    "ja": {
      "title": "マラカイトのネックレス",
      "description": "マラカイトのビーズを使ったLiteシリーズのネックレス。素材は18Kゴールド。"
    },
    "metal": {
      "fr": "Or 18 carats",
      "es": "Oro de 18 quilates",
      "ja": "18Kゴールド"
    },
    "stones": {
      "fr": "Malachite",
      "es": "Malaquita",
      "ja": "マラカイト"
    }
  },
  "lite-52538": {
    "en": "Lapis necklace",
    "fr": {
      "title": "Collier lapis-lazuli",
      "description": "Un collier de perles de la série Lite en lapis-lazuli, en or 18 carats ou alliage."
    },
    "es": {
      "title": "Collar de lapislázuli",
      "description": "Un collar de cuentas de la serie Lite de lapislázuli, en oro de 18 quilates o aleación."
    },
    "ja": {
      "title": "ラピスラズリのネックレス",
      "description": "ラピスラズリのビーズを使ったLiteシリーズのネックレス。素材は18Kゴールドまたはアロイ。"
    },
    "metal": {
      "fr": "Or 18 carats ou alliage",
      "es": "Oro de 18 quilates o aleación",
      "ja": "18Kゴールドまたはアロイ"
    },
    "stones": {
      "fr": "Lapis-lazuli",
      "es": "Lapislázuli",
      "ja": "ラピスラズリ"
    }
  },
  "lite-52542": {
    "en": "Small joys malachite necklace",
    "fr": {
      "title": "Collier malachite Petits bonheurs",
      "description": "Un collier de perles de la série Lite en malachite, en or 18 carats, alliage ou or pur."
    },
    "es": {
      "title": "Collar de malaquita Pequeñas alegrías",
      "description": "Un collar de cuentas de la serie Lite de malaquita, en oro de 18 quilates, aleación u oro puro."
    },
    "ja": {
      "title": "小確幸のマラカイトネックレス",
      "description": "マラカイトのビーズを使ったLiteシリーズのネックレス。素材は18Kゴールド、アロイ、または純金。"
    },
    "metal": {
      "fr": "Or 18 carats, alliage ou or pur",
      "es": "Oro de 18 quilates, aleación u oro puro",
      "ja": "18Kゴールド、アロイ、または純金"
    },
    "stones": {
      "fr": "Malachite",
      "es": "Malaquita",
      "ja": "マラカイト"
    }
  }
}
