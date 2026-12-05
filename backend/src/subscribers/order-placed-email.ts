import type { SubscriberArgs, SubscriberConfig } from "@medusajs/framework"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"
import { orderPlaced, staffOrder, type OrderEmailData } from "../lib/email/templates"
import { toEmailLocale } from "../lib/email/strings"
import { JEWELLERY_MODULE } from "../modules/jewellery"
import { isSingleEmail } from "../lib/email/escape"
import { evaluateOrderRisk, fetchStripeChecks, reviewThreshold } from "../lib/order-risk"
import { adminUrl, brand, sendAll, sendEmail, staffRecipients, storefrontUrl } from "../lib/email/send"

const num = (v: unknown) => Number((v as any)?.numeric_ ?? v ?? 0) || 0

/** Order confirmation to the customer and a short notice to the staff inbox. */
const RING_LABEL: Record<string, [label: string, unsure: string]> = {
  en: ["Ring size", "to be confirmed with you"],
  "zh-hk": ["戒指尺寸", "待與您確認"],
  "zh-cn": ["戒指尺寸", "待与您确认"],
  fr: ["Taille de bague", "à confirmer avec vous"],
  es: ["Talla de anillo", "por confirmar con usted"],
  ja: ["リングサイズ", "ご連絡のうえ確認"],
}

/** The ring size picked on the product page, as a line under the item name. HK sizes match the storefront's list. */
function ringSizeSubtitle(code: unknown, locale: string): string | null {
  const c = String(code ?? "")
  const [label, unsure] = RING_LABEL[locale] ?? RING_LABEL.en
  if (c === "unsure") return `${label}: ${unsure}`
  return /^(8|9|1\d|2[0-2])$/.test(c) ? `${label}: HK ${c}` : null
}

export default async function orderPlacedEmail({ event, container }: SubscriberArgs<{ id: string }>) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({
    entity: "order",
    fields: [
      "id", "display_id", "email", "customer_id", "currency_code", "locale", "created_at", "metadata",
      "item_subtotal", "discount_total", "shipping_total", "tax_total", "total",
      "items.title", "items.product_id", "items.product_title", "items.variant_title", "items.metadata", "items.quantity", "items.subtotal",
      "shipping_address.*", "shipping_methods.shipping_option_id", "shipping_methods.name",
      "shipping_methods.data",
      "payment_collections.payments.data", "payment_collections.payments.provider_id",
    ],
    filters: { id: event.data.id },
  })
  const order = data[0] as any
  if (!order) return

  // The item number tells apart pieces that share a name ("Collector ring").
  const productIds = [...new Set((order.items ?? []).map((i: any) => i.product_id).filter(Boolean))] as string[]
  const refs = new Map<string, string>()
  if (productIds.length) {
    try {
      const jewellery = container.resolve(JEWELLERY_MODULE) as any
      for (const p of await jewellery.listPieces({ product_id: productIds }, { select: ["product_id", "item_number"] })) {
        if (p.item_number) refs.set(p.product_id, p.item_number)
      }
    } catch (e) {
      logger.warn(`Item numbers for order ${order.id}: ${(e as Error).message}`)
    }
  }

  const meta = (order.metadata ?? {}) as Record<string, unknown>
  const locale = toEmailLocale(meta.locale ?? order.locale)
  const pickup = await isPickup(container, order)
  const a = order.shipping_address
  const name = [a?.first_name, a?.last_name].filter(Boolean).join(" ")
  const d: OrderEmailData = {
    number: String(order.display_id),
    createdAt: new Date(order.created_at),
    email: String(order.email ?? ""),
    currency: String(order.currency_code ?? "hkd"),
    items: (order.items ?? []).map((i: any) => ({
      title: i.product_title || i.title,
      subtitle: ringSizeSubtitle(i.metadata?.ring_size, locale) ?? (i.variant_title && i.variant_title !== "Default variant" && i.variant_title !== i.product_title ? i.variant_title : null),
      ref: (i.product_id && refs.get(i.product_id)) || null,
      quantity: num(i.quantity),
      // Rows show the price before discounts; the discount gets its own line under the subtotal.
      total: num(i.subtotal),
    })),
    subtotal: num(order.item_subtotal),
    discount: num(order.discount_total),
    shipping: num(order.shipping_total),
    tax: num(order.tax_total),
    total: num(order.total),
    // Chinese and Japanese names are written family name first, with no space.
    customerName: /^(zh|ja)/.test(locale) ? [a?.last_name, a?.first_name].filter(Boolean).join("") : name,
    pickup,
    pickupAddress: pickup && typeof a?.address_1 === "string" && a.address_1 ? a.address_1 : null,
    address: a && !pickup
      ? {
          name,
          lines: addressLines(a, countryName(a.country_code, locale)),
        }
      : null,
    giftMessage: typeof meta.gift_message === "string" && meta.gift_message.trim() ? meta.gift_message.slice(0, 300) : null,
    outsideHongKong: !!a?.country_code && a.country_code.toLowerCase() !== "hk",
    orderUrl: `${storefrontUrl()}/${locale}/order/${order.id}`,
  }

  d.risk = await reviewFlags(container, order, d, pickup).catch((e) => {
    logger.warn(`Review flags for order ${order.id}: ${(e as Error).message}`)
    return []
  })

  const b = brand()
  const jobs: (() => Promise<unknown>)[] = []
  if (isSingleEmail(d.email)) {
    jobs.push(() => sendEmail(container, { to: d.email, template: "order-placed", rendered: orderPlaced(locale, d, b), idempotencyKey: `order-placed-${order.id}`, resource: { id: order.id, type: "order" } }))
  }
  const staffMail = staffOrder(d, name, adminUrl(`/orders/${order.id}`), b)
  for (const to of await staffRecipients(container)) {
    jobs.push(() => sendEmail(container, { to, template: "order-placed-staff", rendered: staffMail, idempotencyKey: `order-placed-staff-${order.id}-${to}`, resource: { id: order.id, type: "order" } }))
  }
  try {
    await sendAll(jobs)
  } catch (e) {
    logger.error(`Emails for order ${order.id}: ${(e as Error).message}`)
    throw e
  }
}

/**
 * Looks for signs that an order needs a second look (see lib/order-risk.ts) and keeps them on
 * the order as metadata.risk_flags, so staff see them in the admin as well as in the email.
 */
async function reviewFlags(container: SubscriberArgs<unknown>["container"], order: any, d: OrderEmailData, pickup: boolean): Promise<string[]> {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const piId = (order.payment_collections ?? []).flatMap((c: any) => c.payments ?? []).map((p: any) => p?.data?.id).find((id: unknown) => typeof id === "string" && id.startsWith("pi_"))
  const stripe = piId ? await fetchStripeChecks(piId) : null
  let ordersToday = 1
  let accountAgeHours: number | null = null
  const since = new Date(Date.now() - 24 * 3600_000)
  if (order.email) {
    const { data } = await query.graph({ entity: "order", fields: ["id"], filters: { email: order.email, created_at: { $gte: since } } })
    ordersToday = Math.max(1, data.length)
  }
  if (order.customer_id) {
    const { data } = await query.graph({ entity: "customer", fields: ["created_at"], filters: { id: order.customer_id } })
    if (data[0]?.created_at) accountAgeHours = (Date.now() - new Date(data[0].created_at).getTime()) / 3600_000
  }
  const a = order.shipping_address
  const flags = evaluateOrderRisk({
    total: d.total,
    reviewAbove: reviewThreshold(),
    pickup,
    shippingCountry: a?.country_code ?? null,
    billingCountry: stripe?.billingCountry,
    cardCountry: stripe?.cardCountry,
    cvcCheck: stripe?.cvcCheck,
    postalCheck: stripe?.postalCheck,
    radarLevel: stripe?.radarLevel,
    addressText: a ? [a.address_1, a.address_2, a.company].filter(Boolean).join(" ") : null,
    email: order.email,
    isGuest: !order.customer_id,
    ordersToday,
    accountAgeHours,
  })
  if (flags.length) {
    const orders = container.resolve(Modules.ORDER) as any
    await orders.updateOrders(order.id, { metadata: { ...(order.metadata ?? {}), risk_flags: flags.map((f) => f.code).join(","), risk_checked_at: new Date().toISOString() } })
  }
  return flags.map((f) => f.message)
}

/** The pickup option is the shipping option whose type code is "pickup". */
async function isPickup(container: SubscriberArgs<unknown>["container"], order: any): Promise<boolean> {
  const ids = (order.shipping_methods ?? []).map((m: any) => m.shipping_option_id).filter(Boolean)
  if (!ids.length) return false
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({ entity: "shipping_option", fields: ["id", "type.code"], filters: { id: ids } })
  return data.some((o: any) => o.type?.code === "pickup")
}

function countryName(code: string | null | undefined, locale: string) {
  if (!code) return null
  try {
    return new Intl.DisplayNames([locale === "zh-hk" ? "zh-Hant-HK" : locale === "zh-cn" ? "zh-Hans-CN" : locale], { type: "region" }).of(code.toUpperCase()) ?? code.toUpperCase()
  } catch {
    return code.toUpperCase()
  }
}

export const config: SubscriberConfig = { event: "order.placed" }

/** Address lines with city or province dropped when the country line already says it, so Hong Kong does not appear three times. */
export function addressLines(a: any, country: string | null | undefined): string[] {
  const norm = (v: unknown) => String(v ?? "").trim().toLowerCase().replace(/\s+/g, " ")
  const c = norm(country)
  const covered = (v: unknown) => !!norm(v) && !!c && (c === norm(v) || c.startsWith(norm(v) + " "))
  const city = covered(a.city) ? "" : a.city
  const province = covered(a.province) || norm(a.province) === norm(a.city) ? "" : a.province
  return [a.address_1, a.address_2, [a.postal_code, city].filter(Boolean).join(" "), province, country, a.phone]
    .filter((x: unknown) => typeof x === "string" && x.trim()) as string[]
}
