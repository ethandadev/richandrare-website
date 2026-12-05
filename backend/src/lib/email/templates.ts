import { esc } from "./escape"
import { STRINGS, INTL_TAG, fill, type EmailLocale } from "./strings"

export type Rendered = { subject: string; html: string; text: string }

const INK = "#1b2638"
const INK_2 = "#4b5563"
const LINE = "#e5e7eb"
const ACCENT = "#0e5361"
const SERIF = "'Bodoni 72', Didot, 'Bodoni MT', Georgia, 'Songti TC', 'Songti SC', serif"
const SANS = "-apple-system, 'Helvetica Neue', Helvetica, Arial, 'PingFang TC', 'PingFang SC', 'Hiragino Sans', 'Microsoft JhengHei', sans-serif"

export type Brand = {
  /** Absolute https URL of the black logo PNG. */
  logoUrl: string | null
  homeUrl: string
  csEmail: string
}

/**
 * Table-based shell that holds up in Outlook, Gmail and Apple Mail.
 * Every value placed in it must already be escaped.
 */
function shell(lang: string, preheader: string, brand: Brand, body: string, footer: string) {
  const logo = brand.logoUrl
    ? `<img src="${esc(brand.logoUrl)}" width="224" height="47" alt="Rich &amp; Rare" style="display:block;border:0;width:224px;height:auto;margin:0 auto;background:#ffffff">`
    : `<span style="font-family:${SERIF};font-size:24px;letter-spacing:2px;color:${INK}">RICH &amp; RARE</span>`
  return `<!doctype html>
<html lang="${esc(lang)}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">
<meta name="supported-color-schemes" content="light">
<title>Rich &amp; Rare</title>
</head>
<body style="margin:0;padding:0;background:#f5f4f1;color:${INK};-webkit-text-size-adjust:100%">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent">${preheader}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f5f4f1">
<tr><td align="center" style="padding:32px 12px">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:#ffffff">
<tr><td align="center" style="padding:40px 32px 28px;border-bottom:1px solid ${LINE}"><a href="${esc(brand.homeUrl)}" style="text-decoration:none">${logo}</a></td></tr>
<tr><td style="padding:36px 32px 40px;font-family:${SANS};font-size:15px;line-height:1.6;color:${INK}">${body}</td></tr>
<tr><td style="padding:24px 32px 32px;border-top:1px solid ${LINE};font-family:${SANS};font-size:12px;line-height:1.6;color:${INK_2};text-align:center">${footer}</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`
}

function heading(text: string) {
  return `<h1 style="margin:0 0 16px;font-family:${SERIF};font-weight:400;font-size:28px;line-height:1.25;color:${INK};text-align:center">${esc(text)}</h1>`
}

/** Padding sits on the cell, which Outlook honours; the border keeps the whole button clickable elsewhere. */
function button(label: string, url: string) {
  return `<table role="presentation" cellpadding="0" cellspacing="0" align="center" style="margin:28px auto"><tr><td align="center" bgcolor="${ACCENT}" style="background:${ACCENT};padding:14px 28px">
<a href="${esc(url)}" style="display:inline-block;font-family:${SANS};font-size:15px;color:#ffffff;text-decoration:none">${esc(label)}</a>
</td></tr></table>`
}

function footer(l: EmailLocale, brand: Brand) {
  const t = STRINGS[l]
  const mail = `<a href="mailto:${esc(brand.csEmail)}" style="color:${INK}">${esc(brand.csEmail)}</a>`
  return `${fill(esc(t.contact), { email: mail })}<br>${esc(t.no_payment_request)}<br>${esc(t.address_line)}`
}

/** Same style as the shop: no ".00" on whole amounts. */
export function money(amount: number, currency: string, l: EmailLocale) {
  const whole = Number.isInteger(amount)
  try {
    return new Intl.NumberFormat(INTL_TAG[l], { style: "currency", currency: currency.toUpperCase(), currencyDisplay: "symbol", maximumFractionDigits: whole ? 0 : 2 }).format(amount)
  } catch {
    return `${currency.toUpperCase()} ${whole ? String(amount) : amount.toFixed(2)}`
  }
}

export type OrderEmailData = {
  number: string
  createdAt: Date
  email: string
  currency: string
  /** Line amounts before any discount, so the rows add up to the subtotal. */
  items: { title: string; subtitle?: string | null; ref?: string | null; quantity: number; total: number }[]
  subtotal: number
  discount: number
  shipping: number
  tax: number
  total: number
  pickup: boolean
  /** Address of the boutique chosen for collection; the Hong Kong boutique line is used when it is missing. */
  pickupAddress?: string | null
  address: { name: string; lines: string[] } | null
  /** Plain-language reasons staff should check this order before shipping. */
  risk?: string[]
  /** Name the customer gave for the order, used in the greeting; no greeting when empty. */
  customerName?: string | null
  giftMessage: string | null
  outsideHongKong: boolean
  orderUrl: string | null
}

export function orderPlaced(l: EmailLocale, d: OrderEmailData, brand: Brand): Rendered {
  const t = STRINGS[l]
  const m = (v: number) => esc(money(v, d.currency, l))
  const date = new Intl.DateTimeFormat(INTL_TAG[l], { dateStyle: "long", timeZone: "Asia/Hong_Kong" }).format(d.createdAt)
  const subject = fill(t.order_subject, { number: `#${d.number}` })
  const intro = d.pickup ? t.order_intro_pickup : t.order_intro_delivery

  const rows = d.items
    .map((i) => {
      return `<tr><td style="padding:12px 0;vertical-align:top;border-bottom:1px solid ${LINE}">
<div style="font-family:${SERIF};font-size:17px;color:${INK}">${esc(i.title)}</div>
${i.subtitle ? `<div style="font-size:13px;color:${INK_2}">${esc(i.subtitle)}</div>` : ""}
${i.ref ? `<div style="font-size:13px;color:${INK_2};font-variant-numeric:tabular-nums">${esc(fill(t.item_number, { number: i.ref }))}</div>` : ""}
<div style="font-size:13px;color:${INK_2}">${esc(fill(t.quantity, { n: i.quantity }))}</div>
</td><td align="right" style="padding:12px 0;vertical-align:top;white-space:nowrap;border-bottom:1px solid ${LINE};font-variant-numeric:tabular-nums">${m(i.total)}</td></tr>`
    })
    .join("")

  const line = (label: string, value: string, strong = false) =>
    `<tr><td style="padding:4px 0;color:${strong ? INK : INK_2};${strong ? "font-size:17px;" : ""}">${esc(label)}</td><td align="right" style="padding:4px 0;font-variant-numeric:tabular-nums;${strong ? "font-size:17px;" : ""}">${value}</td></tr>`

  const where = d.pickup
    ? `<p style="margin:0 0 4px;font-size:13px;color:${INK_2}">${esc(t.pickup_at)}</p><p style="margin:0">${esc(d.pickupAddress ? `Rich & Rare, ${d.pickupAddress}` : t.address_line)}<br>${esc(t.pickup_hours)}</p>`
    : d.address
      ? `<p style="margin:0 0 4px;font-size:13px;color:${INK_2}">${esc(t.ship_to)}</p><p style="margin:0">${[d.address.name, ...d.address.lines].map(esc).join("<br>")}</p>`
      : ""

  const hello = d.customerName ? fill(t.greeting, { name: d.customerName.replace(/[\r\n]+/g, " ").slice(0, 80) }) : null
  const body = `${heading(t.order_heading)}
${hello ? `<p style="margin:0 0 8px;text-align:center">${esc(hello)}</p>` : ""}<p style="margin:0 0 28px;text-align:center;color:${INK_2}">${esc(intro)}</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:24px">
<tr><td style="font-size:13px;color:${INK_2}">${esc(t.order_number)}</td><td align="right" style="font-size:13px;color:${INK_2}">${esc(t.order_date)}</td></tr>
<tr><td style="font-family:${SERIF};font-size:20px">#${esc(d.number)}</td><td align="right">${esc(date)}</td></tr>
</table>
<h2 style="margin:0;padding-bottom:4px;border-bottom:1px solid ${LINE};font-family:${SANS};font-size:13px;font-weight:400;color:${INK_2}">${esc(t.items)}</h2>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rows}</table>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:16px 0 28px">
${line(t.subtotal, m(d.subtotal))}
${d.discount > 0 ? line(t.discount, `-${m(d.discount)}`) : ""}
${line(t.delivery, d.shipping > 0 ? m(d.shipping) : esc(t.free))}
${d.tax > 0 ? line(t.tax, m(d.tax)) : ""}
${line(t.total, m(d.total), true)}
</table>
${where}
${d.giftMessage ? `<p style="margin:20px 0 4px;font-size:13px;color:${INK_2}">${esc(t.gift_message)}</p><p style="margin:0;font-family:${SERIF};font-style:italic">${esc(d.giftMessage)}</p>` : ""}
${d.outsideHongKong && !d.pickup ? `<p style="margin:24px 0 0;padding:12px 16px;background:#f5f4f1;font-size:13px">${esc(t.duties)}</p>` : ""}
${d.orderUrl ? button(t.view_order, d.orderUrl) : ""}`

  const text = [
    t.order_heading,
    ...(hello ? [hello] : []),
    intro,
    "",
    `${t.order_number}: #${d.number}`,
    `${t.order_date}: ${date}`,
    "",
    ...d.items.map((i) => `${i.title}${i.subtitle ? ` (${i.subtitle})` : ""}${i.ref ? ` (${fill(t.item_number, { number: i.ref })})` : ""}  x${i.quantity}  ${money(i.total, d.currency, l)}`),
    "",
    `${t.subtotal}: ${money(d.subtotal, d.currency, l)}`,
    ...(d.discount > 0 ? [`${t.discount}: -${money(d.discount, d.currency, l)}`] : []),
    `${t.delivery}: ${d.shipping > 0 ? money(d.shipping, d.currency, l) : t.free}`,
    ...(d.tax > 0 ? [`${t.tax}: ${money(d.tax, d.currency, l)}`] : []),
    `${t.total}: ${money(d.total, d.currency, l)}`,
    "",
    d.pickup ? `${t.pickup_at}: ${d.pickupAddress ? `Rich & Rare, ${d.pickupAddress}` : t.address_line}, ${t.pickup_hours}` : d.address ? `${t.ship_to}: ${[d.address.name, ...d.address.lines].join(", ")}` : "",
    ...(d.giftMessage ? ["", `${t.gift_message}: ${d.giftMessage}`] : []),
    ...(d.outsideHongKong && !d.pickup ? ["", t.duties] : []),
    ...(d.orderUrl ? ["", `${t.view_order}: ${d.orderUrl}`] : []),
    "",
    fill(t.contact, { email: brand.csEmail }),
  ].join("\n")

  return { subject, html: shell(INTL_TAG[l], esc(intro), brand, body, footer(l, brand)), text }
}

export function passwordReset(l: EmailLocale, resetUrl: string, brand: Brand): Rendered {
  const t = STRINGS[l]
  const body = `${heading(t.reset_heading)}
<p style="margin:0;text-align:center">${esc(t.reset_text)}</p>
${button(t.reset_button, resetUrl)}
<p style="margin:0 0 20px;text-align:center;color:${INK_2}">${esc(t.reset_ignore)}</p>
<p style="margin:0;font-size:12px;color:${INK_2};word-break:break-all">${esc(t.link_fallback)}<br><a href="${esc(resetUrl)}" style="color:${INK_2}">${esc(resetUrl)}</a></p>`
  const text = [t.reset_heading, "", t.reset_text, "", resetUrl, "", t.reset_ignore].join("\n")
  return { subject: t.reset_subject, html: shell(INTL_TAG[l], esc(t.reset_text), brand, body, footer(l, brand)), text }
}

/** Sent for every sign-up request; the link finishes the account. */
export function signupLink(l: EmailLocale, url: string, brand: Brand): Rendered {
  const t = STRINGS[l]
  const body = `${heading(t.signup_heading)}
<p style="margin:0;text-align:center">${esc(t.signup_text)}</p>
${button(t.signup_button, url)}
<p style="margin:0 0 20px;text-align:center;color:${INK_2}">${esc(t.signup_ignore)}</p>
<p style="margin:0;font-size:12px;color:${INK_2};word-break:break-all">${esc(t.link_fallback)}<br><a href="${esc(url)}" style="color:${INK_2}">${esc(url)}</a></p>`
  const text = [t.signup_heading, "", t.signup_text, "", url, "", t.signup_ignore].join("\n")
  return { subject: t.signup_subject, html: shell(INTL_TAG[l], esc(t.signup_text), brand, body, footer(l, brand)), text }
}

/** Sent instead of a sign-up link when the email already has an account, so the form itself never says so. */
export function accountExists(l: EmailLocale, signInUrl: string, brand: Brand): Rendered {
  const t = STRINGS[l]
  const body = `${heading(t.exists_heading)}
<p style="margin:0;text-align:center">${esc(t.exists_text)}</p>
${button(t.exists_button, signInUrl)}
<p style="margin:0;text-align:center;color:${INK_2}">${esc(t.exists_ignore)}</p>`
  const text = [t.exists_heading, "", t.exists_text, "", signInUrl, "", t.exists_ignore].join("\n")
  return { subject: t.exists_subject, html: shell(INTL_TAG[l], esc(t.exists_text), brand, body, footer(l, brand)), text }
}

export type AppointmentConfirmData = { name: string; kind: string; preferredDate: string | null; piece: string | null }

/** Sent to the address typed into the request form, so it repeats only what that person already wrote and leaves their message out. */
export function appointmentConfirmation(l: EmailLocale, d: AppointmentConfirmData, brand: Brand): Rendered {
  const t = STRINGS[l]
  const kinds: Record<string, string> = { boutique: t.appt_kind_boutique, video: t.appt_kind_video, enquiry: t.appt_kind_enquiry }
  const clean = (v: string, n: number) => v.replace(/[\r\n]+/g, " ").slice(0, n)
  const rows: [string, string | null][] = [
    [t.appt_label_type, kinds[d.kind] ?? null],
    [t.appt_label_when, d.preferredDate ? clean(d.preferredDate, 80) : null],
    [t.appt_label_piece, d.piece ? clean(d.piece, 120) : null],
  ]
  const shown = rows.filter((r): r is [string, string] => !!r[1])
  const hello = fill(t.greeting, { name: clean(d.name, 80) })
  const body = `${heading(t.appt_heading)}
<p style="margin:0 0 8px;text-align:center">${esc(hello)}</p>
<p style="margin:0 0 28px;text-align:center;color:${INK_2}">${esc(t.appt_text)}</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0">${shown
    .map(([k, v]) => `<tr><td style="padding:6px 12px 6px 0;vertical-align:top;color:${INK_2};white-space:nowrap">${esc(k)}</td><td style="padding:6px 0">${esc(v)}</td></tr>`)
    .join("")}</table>`
  const text = [t.appt_heading, "", hello, t.appt_text, "", ...shown.map(([k, v]) => `${k}: ${v}`), "", fill(t.contact, { email: brand.csEmail })].join("\n")
  return { subject: t.appt_heading, html: shell(INTL_TAG[l], esc(t.appt_text), brand, body, footer(l, brand)), text }
}

/** Staff emails are bilingual, English and Traditional Chinese, like the admin. */
export function staffOrder(d: OrderEmailData, customerName: string, adminUrl: string | null, brand: Brand): Rendered {
  const m = (v: number) => money(v, d.currency, "en")
  const subject = `New order #${d.number} / 新訂單 #${d.number}: ${m(d.total)}`
  const rows = d.items.map((i) => `<li>${esc(i.title)}${i.subtitle ? ` (${esc(i.subtitle)})` : ""}${i.ref ? ` [${esc(i.ref)}]` : ""} × ${i.quantity}: ${esc(m(i.total))}</li>`).join("")
  const body = `${heading(`New order #${d.number} / 新訂單`)}
<p style="margin:0 0 16px">${esc(customerName)} &lt;${esc(d.email)}&gt;</p>
<ul style="margin:0 0 16px;padding-left:20px">${rows}</ul>
${d.discount > 0 ? `<p style="margin:0 0 4px">Discount / 折扣: -${esc(m(d.discount))}</p>` : ""}
<p style="margin:0 0 16px"><strong>Total / 總計: ${esc(m(d.total))}</strong></p>
<p style="margin:0 0 16px">${d.pickup ? `Collect at / 自取: ${esc(d.pickupAddress || "12 Wyndham Street, Central, Hong Kong")}` : d.address ? `Ship to / 送貨: ${[d.address.name, ...d.address.lines].map(esc).join(", ")}` : ""}</p>
${d.giftMessage ? `<p style="margin:0 0 16px">Gift message / 禮品留言: ${esc(d.giftMessage)}</p>` : ""}
${d.risk?.length ? `<div style="margin:0 0 16px;padding:12px 14px;border:1px solid #8a1c1c"><p style="margin:0 0 6px"><strong>Check before shipping / 發貨前請核對</strong></p><ul style="margin:0;padding-left:20px">${d.risk.map((r) => `<li>${esc(r)}</li>`).join("")}</ul></div>` : ""}
${adminUrl ? button("Open in admin / 在後台查看", adminUrl) : ""}`
  const text = [
    `New order #${d.number} / 新訂單`,
    `${customerName} <${d.email}>`,
    ...d.items.map((i) => `- ${i.title}${i.subtitle ? ` (${i.subtitle})` : ""}${i.ref ? ` [${i.ref}]` : ""} x${i.quantity}: ${m(i.total)}`),
    ...(d.discount > 0 ? [`Discount / 折扣: -${m(d.discount)}`] : []),
    `Total / 總計: ${m(d.total)}`,
    d.pickup ? `Collect at / 自取: ${d.pickupAddress || "12 Wyndham Street, Central, Hong Kong"}` : d.address ? `Ship to / 送貨: ${[d.address.name, ...d.address.lines].join(", ")}` : "",
    ...(d.giftMessage ? [`Gift message / 禮品留言: ${d.giftMessage}`] : []),
    ...(d.risk?.length ? ["Check before shipping / 發貨前請核對:", ...d.risk.map((r) => `- ${r}`)] : []),
    ...(adminUrl ? [adminUrl] : []),
  ].join("\n")
  return { subject, html: shell("en", esc(subject), brand, body, esc("Rich & Rare staff notice / 員工通知")), text }
}

/** A short staff notice: a title, one sentence and a list of things to check. */
export function plainStaffNotice(subject: string, intro: string, lines: string[], url: string | null, brand: Brand): Rendered {
  const body = `${heading(subject)}
<p style="margin:0 0 16px">${esc(intro)}</p>
<ul style="margin:0 0 16px;padding-left:20px">${lines.map((l) => `<li>${esc(l)}</li>`).join("")}</ul>
${url ? button("Open in admin / 在後台查看", url) : ""}`
  const text = [subject, intro, ...lines.map((l) => `- ${l}`), ...(url ? [url] : [])].join("\n")
  return { subject, html: shell("en", esc(subject), brand, body, esc("Rich & Rare staff notice / 員工通知")), text }
}

export type AppointmentEmailData = {
  name: string
  email: string
  phone: string | null
  preferredContact: string
  kind: string
  boutique: string | null
  preferredDate: string | null
  message: string | null
  piece: string | null
  locale: string
}

export function staffAppointment(d: AppointmentEmailData, adminUrl: string | null, brand: Brand): Rendered {
  const kinds: Record<string, string> = { boutique: "Boutique visit / 到店", video: "Video call / 視像通話", enquiry: "Question / 查詢" }
  const kind = kinds[d.kind] ?? d.kind
  // Staff read these rows, so show words in sentence case instead of the stored codes.
  const contacts: Record<string, string> = { email: "Email / 電郵", phone: "Phone call / 電話", whatsapp: "WhatsApp", wechat: "WeChat / 微信" }
  const languages: Record<string, string> = { en: "English", "zh-hk": "繁體中文", "zh-cn": "简体中文", fr: "Français", es: "Español", ja: "日本語" }
  const subject = `Appointment request / 預約: ${d.name.replace(/[\r\n]+/g, " ").slice(0, 80)} (${kind})`
  const rows: [string, string | null][] = [
    ["Name / 姓名", d.name],
    ["Email / 電郵", d.email],
    ["Phone / 電話", d.phone],
    ["Contact by / 聯絡方式", contacts[d.preferredContact] ?? d.preferredContact],
    ["Type / 類型", kind],
    ["Boutique / 店舖", d.boutique],
    ["Preferred time / 希望時間", d.preferredDate],
    ["Piece / 作品", d.piece],
    ["Language / 語言", d.locale ? languages[d.locale.toLowerCase()] ?? d.locale : d.locale],
    ["Message / 留言", d.message],
  ]
  const body = `${heading("Appointment request / 預約")}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rows
    .filter(([, v]) => v)
    .map(([k, v]) => `<tr><td style="padding:6px 12px 6px 0;vertical-align:top;color:${INK_2};white-space:nowrap">${esc(k)}</td><td style="padding:6px 0;white-space:pre-wrap">${esc(v)}</td></tr>`)
    .join("")}</table>
${adminUrl ? button("Open in admin / 在後台查看", adminUrl) : ""}`
  const text = rows.filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join("\n")
  return { subject, html: shell("en", esc(subject), brand, body, esc("Rich & Rare staff notice / 員工通知")), text }
}
