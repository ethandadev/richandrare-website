import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { listStripeIntents, reconcile, type ShopOrder } from "../lib/reconcile"
import { adminUrl, brand, sendAll, sendEmail, staffRecipients } from "../lib/email/send"
import { plainStaffNotice } from "../lib/email/templates"

/**
 * Every morning (06:00 Hong Kong) compares the last 48 hours of Stripe payments with the shop's
 * orders. Staff get an email only when something does not match.
 */
export default async function reconcilePayments(container: MedusaContainer) {
  if (!process.env.STRIPE_API_KEY) return
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const now = Math.floor(Date.now() / 1000)
  const since = now - 48 * 3600
  try {
    const intents = await listStripeIntents(since)
    const { data } = await query.graph({
      entity: "order",
      fields: ["id", "display_id", "total", "currency_code", "payment_collections.payments.data"],
      filters: { created_at: { $gte: new Date((since - 3600) * 1000) } },
    })
    const orders: ShopOrder[] = (data as any[]).map((o) => ({
      id: o.id,
      display_id: o.display_id,
      total: Number(o.total?.numeric_ ?? o.total ?? 0),
      currency: String(o.currency_code ?? "hkd"),
      paymentIntentIds: (o.payment_collections ?? []).flatMap((c: any) => c.payments ?? []).map((p: any) => p?.data?.id).filter((id: unknown) => typeof id === "string" && id.startsWith("pi_")),
    }))
    const problems = reconcile(intents, orders, now)
    logger.info(`Payment check: ${intents.length} Stripe payments, ${orders.length} orders, ${problems.length} to look at`)
    if (!problems.length) return
    const rendered = plainStaffNotice(
      `Payment check: ${problems.length} to look at / 付款核對: ${problems.length} 項需跟進`,
      "Stripe and the shop do not agree on these. / 以下 Stripe 與網店記錄不一致。",
      problems.map((p) => p.message),
      adminUrl("/orders"),
      brand()
    )
    const day = new Date().toISOString().slice(0, 10)
    await sendAll((await staffRecipients(container)).map((to) => () => sendEmail(container, { to, template: "payment-check", rendered, idempotencyKey: `payment-check-${day}-${to}` })))
  } catch (e) {
    // A check that cannot run is logged; the log line is the alert.
    logger.error(`Payment check failed: ${(e as Error).message}`)
  }
}

export const config = { name: "reconcile-payments", schedule: "0 22 * * *" } // 22:00 UTC = 06:00 Hong Kong
