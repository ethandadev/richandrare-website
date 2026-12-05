/**
 * Customer email copy in the six shop languages. French, Spanish and Japanese were
 * drafted with software and need the same native check as the rest of the site.
 */
export const EMAIL_LOCALES = ["en", "zh-hk", "zh-cn", "fr", "es", "ja"] as const
export type EmailLocale = (typeof EMAIL_LOCALES)[number]

/** Medusa stores "zh-HK", the storefront uses "zh-hk"; anything unknown falls back to English. */
export function toEmailLocale(v: unknown): EmailLocale {
  const s = String(v ?? "").toLowerCase()
  if ((EMAIL_LOCALES as readonly string[]).includes(s)) return s as EmailLocale
  const base = s.split("-")[0]
  if (s === "zh-tw" || s === "zh-mo") return "zh-hk"
  if (s === "zh" || s === "zh-sg") return "zh-cn"
  if (["fr", "es", "ja"].includes(base)) return base as EmailLocale
  return "en"
}

/** BCP 47 tags for number and date formatting. */
export const INTL_TAG: Record<EmailLocale, string> = {
  en: "en-HK", "zh-hk": "zh-HK", "zh-cn": "zh-CN", fr: "fr-FR", es: "es-ES", ja: "ja-JP",
}

type Strings = {
  contact: string
  no_payment_request: string
  address_line: string
  order_subject: string
  order_heading: string
  order_intro_delivery: string
  order_intro_pickup: string
  greeting: string
  order_number: string
  order_date: string
  items: string
  quantity: string
  item_number: string
  subtotal: string
  discount: string
  delivery: string
  free: string
  tax: string
  total: string
  ship_to: string
  pickup_at: string
  pickup_hours: string
  gift_message: string
  duties: string
  view_order: string
  reset_subject: string
  reset_heading: string
  reset_text: string
  reset_button: string
  reset_ignore: string
  link_fallback: string
  signup_subject: string
  signup_heading: string
  signup_text: string
  signup_button: string
  signup_ignore: string
  exists_subject: string
  exists_heading: string
  exists_text: string
  exists_button: string
  exists_ignore: string
  appt_heading: string
  appt_text: string
  appt_kind_boutique: string
  appt_kind_video: string
  appt_kind_enquiry: string
  appt_label_type: string
  appt_label_when: string
  appt_label_piece: string
}

export const STRINGS: Record<EmailLocale, Strings> = {
  en: {
    contact: "Questions? Reply to this email or write to {email}.",
    no_payment_request: "We will never ask for card or payment details by email or chat.",
    address_line: "Rich & Rare, 12 Wyndham Street, Central, Hong Kong",
    order_subject: "Your Rich & Rare order {number}",
    order_heading: "Thank you for your order",
    order_intro_delivery: "We have your order and will be in touch when it is on its way.",
    greeting: "Dear {name},",
    order_intro_pickup: "We have your order and will be in touch when it is ready to collect.",
    order_number: "Order number",
    order_date: "Date",
    items: "Your pieces",
    quantity: "Quantity {n}",
    item_number: "Item {number}",
    subtotal: "Subtotal",
    discount: "Discount",
    delivery: "Delivery",
    free: "Free",
    tax: "Tax",
    total: "Total",
    ship_to: "Delivery to",
    pickup_at: "Collect at",
    pickup_hours: "Monday to Sunday, 11:30 to 19:30",
    gift_message: "Gift message",
    duties: "Import duties and taxes for deliveries outside Hong Kong are charged by your country when the parcel arrives and are paid by you.",
    view_order: "View your order",
    reset_subject: "Reset your Rich & Rare password",
    reset_heading: "Choose a new password",
    reset_text: "Someone asked to reset the password for the Rich & Rare account linked to this email. The link below works for 15 minutes.",
    reset_button: "Choose a new password",
    reset_ignore: "If you did not ask for this, ignore this email. Your password stays the same.",
    link_fallback: "If the button does not work, copy this link into your browser:",
    signup_subject: "Finish creating your Rich & Rare account",
    signup_heading: "Finish creating your account",
    signup_text: "Use the link below to choose a password and finish creating your Rich & Rare account. It works for 24 hours.",
    signup_button: "Choose a password",
    signup_ignore: "If you did not ask for an account, ignore this email. Nothing is created until a password is chosen.",
    exists_subject: "Your Rich & Rare account",
    exists_heading: "You already have an account",
    exists_text: "Someone tried to create a Rich & Rare account with this email, which already has one. Sign in, or choose a new password from the sign-in page if you have forgotten it.",
    exists_button: "Sign in",
    exists_ignore: "If this was not you, ignore this email. Your account is unchanged.",
    appt_heading: "We have your request",
    appt_text: "Thank you for getting in touch. We have your request and will contact you to arrange it.",
    appt_kind_boutique: "Boutique visit",
    appt_kind_video: "Video call",
    appt_kind_enquiry: "Question",
    appt_label_type: "Request",
    appt_label_when: "Preferred time",
    appt_label_piece: "Piece",
  },
  "zh-hk": {
    contact: "如有任何疑問，請直接回覆此電郵，或電郵至 {email}。",
    no_payment_request: "我們絕不會透過電郵或即時通訊索取信用卡或付款資料。",
    address_line: "Rich & Rare，香港中環雲咸街12號",
    order_subject: "您的 Rich & Rare 訂單 {number}",
    order_heading: "感謝您的訂購",
    order_intro_delivery: "我們已收到您的訂單，寄出時會再與您聯絡。",
    greeting: "{name}，您好：",
    order_intro_pickup: "我們已收到您的訂單，可取貨時會再與您聯絡。",
    order_number: "訂單編號",
    order_date: "日期",
    items: "您的作品",
    quantity: "數量 {n}",
    item_number: "貨號 {number}",
    subtotal: "小計",
    discount: "折扣",
    delivery: "送貨",
    free: "免費",
    tax: "稅項",
    total: "總計",
    ship_to: "送貨地址",
    pickup_at: "取貨地點",
    pickup_hours: "星期一至日 11:30 至 19:30",
    gift_message: "禮品留言",
    duties: "寄往香港以外地區的訂單，進口關稅及稅項由當地在包裹到達時徵收，並由您支付。",
    view_order: "查看訂單",
    reset_subject: "重設您的 Rich & Rare 密碼",
    reset_heading: "設定新密碼",
    reset_text: "有人要求重設與此電郵相關的 Rich & Rare 帳戶密碼。以下連結於 15 分鐘內有效。",
    reset_button: "設定新密碼",
    reset_ignore: "如非您本人提出，請忽略此電郵，您的密碼不會改變。",
    link_fallback: "如按鈕無法使用，請將以下連結複製到瀏覽器：",
    signup_subject: "完成建立您的 Rich & Rare 帳戶",
    signup_heading: "完成建立您的帳戶",
    signup_text: "請使用以下連結設定密碼，完成建立您的 Rich & Rare 帳戶。連結於 24 小時內有效。",
    signup_button: "設定密碼",
    signup_ignore: "如您未曾申請帳戶，請忽略此電郵。設定密碼前不會建立任何帳戶。",
    exists_subject: "您的 Rich & Rare 帳戶",
    exists_heading: "您已有帳戶",
    exists_text: "有人嘗試以此電郵建立 Rich & Rare 帳戶，但此電郵已有帳戶。請直接登入；如忘記密碼，可在登入頁面重設。",
    exists_button: "登入",
    exists_ignore: "如非您本人操作，請忽略此電郵，您的帳戶不會改變。",
    appt_heading: "我們已收到您的預約",
    appt_text: "感謝您與我們聯絡。我們已收到您的預約，會盡快與您聯絡安排。",
    appt_kind_boutique: "到店參觀",
    appt_kind_video: "視像通話",
    appt_kind_enquiry: "查詢",
    appt_label_type: "類型",
    appt_label_when: "希望時間",
    appt_label_piece: "作品",
  },
  "zh-cn": {
    contact: "如有任何疑问，请直接回复此邮件，或发送邮件至 {email}。",
    no_payment_request: "我们绝不会通过邮件或即时通讯索取银行卡或付款信息。",
    address_line: "Rich & Rare，香港中环云咸街12号",
    order_subject: "您的 Rich & Rare 订单 {number}",
    order_heading: "感谢您的订购",
    order_intro_delivery: "我们已收到您的订单，寄出时会再与您联系。",
    greeting: "{name}，您好：",
    order_intro_pickup: "我们已收到您的订单，可取货时会再与您联系。",
    order_number: "订单编号",
    order_date: "日期",
    items: "您的作品",
    quantity: "数量 {n}",
    item_number: "货号 {number}",
    subtotal: "小计",
    discount: "折扣",
    delivery: "配送",
    free: "免费",
    tax: "税费",
    total: "总计",
    ship_to: "收货地址",
    pickup_at: "取货地点",
    pickup_hours: "周一至周日 11:30 至 19:30",
    gift_message: "礼品留言",
    duties: "寄往香港以外地区的订单，进口关税及税费由当地在包裹到达时征收，并由您支付。",
    view_order: "查看订单",
    reset_subject: "重置您的 Rich & Rare 密码",
    reset_heading: "设置新密码",
    reset_text: "有人请求重置与此邮箱关联的 Rich & Rare 账户密码。以下链接在 15 分钟内有效。",
    reset_button: "设置新密码",
    reset_ignore: "如非您本人操作，请忽略此邮件，您的密码不会改变。",
    link_fallback: "如按钮无法使用，请将以下链接复制到浏览器：",
    signup_subject: "完成创建您的 Rich & Rare 账户",
    signup_heading: "完成创建您的账户",
    signup_text: "请使用以下链接设置密码，完成创建您的 Rich & Rare 账户。链接在 24 小时内有效。",
    signup_button: "设置密码",
    signup_ignore: "如您未申请账户，请忽略此邮件。设置密码前不会创建任何账户。",
    exists_subject: "您的 Rich & Rare 账户",
    exists_heading: "您已有账户",
    exists_text: "有人尝试用此邮箱创建 Rich & Rare 账户，但此邮箱已有账户。请直接登录；如忘记密码，可在登录页面重置。",
    exists_button: "登录",
    exists_ignore: "如非您本人操作，请忽略此邮件，您的账户不会改变。",
    appt_heading: "我们已收到您的预约",
    appt_text: "感谢您与我们联系。我们已收到您的预约，会尽快与您联系安排。",
    appt_kind_boutique: "到店参观",
    appt_kind_video: "视频通话",
    appt_kind_enquiry: "咨询",
    appt_label_type: "类型",
    appt_label_when: "希望时间",
    appt_label_piece: "作品",
  },
  fr: {
    contact: "Une question ? Répondez à cet e-mail ou écrivez à {email}.",
    no_payment_request: "Nous ne vous demanderons jamais vos coordonnées de carte ou de paiement par e-mail ou par message.",
    address_line: "Rich & Rare, 12 Wyndham Street, Central, Hong Kong",
    order_subject: "Votre commande Rich & Rare {number}",
    order_heading: "Merci pour votre commande",
    order_intro_delivery: "Nous avons bien reçu votre commande et reviendrons vers vous lors de son expédition.",
    greeting: "Bonjour {name},",
    order_intro_pickup: "Nous avons bien reçu votre commande et reviendrons vers vous lorsqu'elle sera prête à être retirée.",
    order_number: "Numéro de commande",
    order_date: "Date",
    items: "Vos pièces",
    quantity: "Quantité {n}",
    item_number: "Réf. {number}",
    subtotal: "Sous-total",
    discount: "Remise",
    delivery: "Livraison",
    free: "Offerte",
    tax: "Taxes",
    total: "Total",
    ship_to: "Livraison à",
    pickup_at: "Retrait à",
    pickup_hours: "Du lundi au dimanche, de 11 h 30 à 19 h 30",
    gift_message: "Message cadeau",
    duties: "Pour les livraisons hors de Hong Kong, les droits de douane et taxes d'importation sont perçus par votre pays à l'arrivée du colis et sont à votre charge.",
    view_order: "Voir votre commande",
    reset_subject: "Réinitialisez votre mot de passe Rich & Rare",
    reset_heading: "Choisissez un nouveau mot de passe",
    reset_text: "Une réinitialisation du mot de passe a été demandée pour le compte Rich & Rare lié à cette adresse. Le lien ci-dessous est valable 15 minutes.",
    reset_button: "Choisir un nouveau mot de passe",
    reset_ignore: "Si vous n'êtes pas à l'origine de cette demande, ignorez cet e-mail. Votre mot de passe reste inchangé.",
    link_fallback: "Si le bouton ne fonctionne pas, copiez ce lien dans votre navigateur :",
    signup_subject: "Finalisez la création de votre compte Rich & Rare",
    signup_heading: "Finalisez la création de votre compte",
    signup_text: "Utilisez le lien ci-dessous pour choisir un mot de passe et finaliser la création de votre compte Rich & Rare. Il est valable 24 heures.",
    signup_button: "Choisir un mot de passe",
    signup_ignore: "Si vous n'avez pas demandé de compte, ignorez cet e-mail. Aucun compte n'est créé tant qu'aucun mot de passe n'a été choisi.",
    exists_subject: "Votre compte Rich & Rare",
    exists_heading: "Vous avez déjà un compte",
    exists_text: "Quelqu'un a essayé de créer un compte Rich & Rare avec cette adresse, qui en a déjà un. Connectez-vous, ou choisissez un nouveau mot de passe depuis la page de connexion si vous l'avez oublié.",
    exists_button: "Se connecter",
    exists_ignore: "Si ce n'était pas vous, ignorez cet e-mail. Votre compte reste inchangé.",
    appt_heading: "Nous avons bien reçu votre demande",
    appt_text: "Merci de nous avoir contactés. Nous avons votre demande et reviendrons vers vous pour l'organiser.",
    appt_kind_boutique: "Visite en boutique",
    appt_kind_video: "Appel vidéo",
    appt_kind_enquiry: "Question",
    appt_label_type: "Demande",
    appt_label_when: "Moment souhaité",
    appt_label_piece: "Pièce",
  },
  es: {
    contact: "¿Tienes alguna pregunta? Responde a este correo o escribe a {email}.",
    no_payment_request: "Nunca te pediremos los datos de tu tarjeta o de pago por correo electrónico ni por chat.",
    address_line: "Rich & Rare, 12 Wyndham Street, Central, Hong Kong",
    order_subject: "Tu pedido de Rich & Rare {number}",
    order_heading: "Gracias por tu pedido",
    order_intro_delivery: "Hemos recibido tu pedido y te avisaremos cuando salga hacia ti.",
    greeting: "Hola {name},",
    order_intro_pickup: "Hemos recibido tu pedido y te avisaremos cuando esté listo para recoger.",
    order_number: "Número de pedido",
    order_date: "Fecha",
    items: "Tus piezas",
    quantity: "Cantidad {n}",
    item_number: "Ref. {number}",
    subtotal: "Subtotal",
    discount: "Descuento",
    delivery: "Envío",
    free: "Gratis",
    tax: "Impuestos",
    total: "Total",
    ship_to: "Entrega en",
    pickup_at: "Recogida en",
    pickup_hours: "De lunes a domingo, de 11:30 a 19:30",
    gift_message: "Mensaje de regalo",
    duties: "En los envíos fuera de Hong Kong, tu país cobra los aranceles e impuestos de importación cuando llega el paquete, y corren a tu cargo.",
    view_order: "Ver tu pedido",
    reset_subject: "Restablece tu contraseña de Rich & Rare",
    reset_heading: "Elige una contraseña nueva",
    reset_text: "Se ha pedido restablecer la contraseña de la cuenta de Rich & Rare vinculada a este correo. El enlace de abajo funciona durante 15 minutos.",
    reset_button: "Elegir una contraseña nueva",
    reset_ignore: "Si no lo has pedido tú, ignora este correo. Tu contraseña no cambia.",
    link_fallback: "Si el botón no funciona, copia este enlace en tu navegador:",
    signup_subject: "Termina de crear tu cuenta de Rich & Rare",
    signup_heading: "Termina de crear tu cuenta",
    signup_text: "Usa el enlace de abajo para elegir una contraseña y terminar de crear tu cuenta de Rich & Rare. Funciona durante 24 horas.",
    signup_button: "Elegir contraseña",
    signup_ignore: "Si no has pedido una cuenta, ignora este correo. No se crea ninguna cuenta hasta que se elija una contraseña.",
    exists_subject: "Tu cuenta de Rich & Rare",
    exists_heading: "Ya tienes una cuenta",
    exists_text: "Alguien ha intentado crear una cuenta de Rich & Rare con este correo, que ya tiene una. Inicia sesión o, si has olvidado la contraseña, elige una nueva desde la página de inicio de sesión.",
    exists_button: "Iniciar sesión",
    exists_ignore: "Si no has sido tú, ignora este correo. Tu cuenta no cambia.",
    appt_heading: "Hemos recibido tu solicitud",
    appt_text: "Gracias por escribirnos. Hemos recibido tu solicitud y nos pondremos en contacto contigo para organizarla.",
    appt_kind_boutique: "Visita a la boutique",
    appt_kind_video: "Videollamada",
    appt_kind_enquiry: "Consulta",
    appt_label_type: "Solicitud",
    appt_label_when: "Momento preferido",
    appt_label_piece: "Pieza",
  },
  ja: {
    contact: "ご不明な点は、このメールにご返信いただくか、{email} までお送りください。",
    no_payment_request: "当社がメールやチャットでカード情報や支払い情報をお尋ねすることはありません。",
    address_line: "Rich & Rare 香港中環雲咸街12号",
    order_subject: "Rich & Rare ご注文 {number}",
    order_heading: "ご注文ありがとうございます",
    order_intro_delivery: "ご注文を承りました。発送の際に改めてご連絡いたします。",
    greeting: "{name} 様",
    order_intro_pickup: "ご注文を承りました。お受け取りの準備が整い次第、改めてご連絡いたします。",
    order_number: "注文番号",
    order_date: "日付",
    items: "ご注文の品",
    quantity: "数量 {n}",
    item_number: "品番 {number}",
    subtotal: "小計",
    discount: "割引",
    delivery: "配送",
    free: "無料",
    tax: "税",
    total: "合計",
    ship_to: "お届け先",
    pickup_at: "受け取り場所",
    pickup_hours: "月曜日から日曜日 11:30〜19:30",
    gift_message: "ギフトメッセージ",
    duties: "香港以外へのお届けでは、輸入関税および税金がお荷物の到着時にお届け先の国で課され、お客様のご負担となります。",
    view_order: "ご注文を確認する",
    reset_subject: "Rich & Rare パスワードの再設定",
    reset_heading: "新しいパスワードを設定",
    reset_text: "このメールアドレスに紐づく Rich & Rare アカウントのパスワード再設定が申請されました。下記のリンクは15分間有効です。",
    reset_button: "新しいパスワードを設定する",
    reset_ignore: "お心当たりがない場合は、このメールを無視してください。パスワードは変更されません。",
    link_fallback: "ボタンが使えない場合は、次のリンクをブラウザに貼り付けてください：",
    signup_subject: "Rich & Rare アカウントの作成を完了してください",
    signup_heading: "アカウントの作成を完了してください",
    signup_text: "以下のリンクからパスワードを設定して、Rich & Rare アカウントの作成を完了してください。リンクの有効期限は24時間です。",
    signup_button: "パスワードを設定する",
    signup_ignore: "アカウントの作成を申し込んでいない場合は、このメールを無視してください。パスワードが設定されるまでアカウントは作成されません。",
    exists_subject: "Rich & Rare アカウントについて",
    exists_heading: "すでにアカウントをお持ちです",
    exists_text: "このメールアドレスで Rich & Rare アカウントの作成が試みられましたが、すでにアカウントが登録されています。ログインしてください。パスワードをお忘れの場合は、ログインページから再設定できます。",
    exists_button: "ログイン",
    exists_ignore: "お心当たりがない場合は、このメールを無視してください。アカウントは変更されません。",
    appt_heading: "ご依頼を承りました",
    appt_text: "お問い合わせありがとうございます。ご依頼を承りました。日程などについて、改めてご連絡いたします。",
    appt_kind_boutique: "ブティックでのご来店",
    appt_kind_video: "ビデオ通話",
    appt_kind_enquiry: "ご質問",
    appt_label_type: "ご依頼の種類",
    appt_label_when: "ご希望の日時",
    appt_label_piece: "作品",
  },
}

export function fill(s: string, vars: Record<string, string | number>): string {
  return s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m))
}
