/**
 * Daily check that Stripe and the shop agree: every payment Stripe took has an order, and every
 * order was really paid for the right amount. Pure comparison here; the job in src/jobs fetches.
 */
export type StripeIntent = { id: string; amount: number; currency: string; status: string; created: number }
export type ShopOrder = { id: string; display_id: number | string; total: number; currency: string; paymentIntentIds: string[] }
export type Mismatch = { kind: "paid_no_order" | "order_not_paid" | "amount_differs"; message: string }

/** Whole minor units (cents) for a major-unit amount. */
export const minor = (n: number) => Math.round(n * 100)

export function reconcile(intents: StripeIntent[], orders: ShopOrder[], nowSec: number, graceSec = 30 * 60): Mismatch[] {
  const out: Mismatch[] = []
  const byIntent = new Map(intents.map((i) => [i.id, i]))
  const orderedIntents = new Set(orders.flatMap((o) => o.paymentIntentIds))
  for (const i of intents) {
    if (i.status === "succeeded" && !orderedIntents.has(i.id) && nowSec - i.created > graceSec) {
      out.push({ kind: "paid_no_order", message: `Stripe took ${(i.amount / 100).toFixed(2)} ${i.currency.toUpperCase()} (${i.id}) but there is no order for it. Find the buyer in Stripe and either create the order or refund.` })
    }
  }
  for (const o of orders) {
    if (!o.paymentIntentIds.length) {
      out.push({ kind: "order_not_paid", message: `Order #${o.display_id} has no card payment attached.` })
      continue
    }
    for (const id of o.paymentIntentIds) {
      const i = byIntent.get(id)
      if (!i) continue // older than the window, or outside it; the next run covers it
      if (i.status !== "succeeded") out.push({ kind: "order_not_paid", message: `Order #${o.display_id}: Stripe shows ${id} as "${i.status}", not paid.` })
      else if (i.amount !== minor(o.total) || i.currency.toLowerCase() !== o.currency.toLowerCase()) {
        out.push({ kind: "amount_differs", message: `Order #${o.display_id} is ${o.total} ${o.currency.toUpperCase()} but Stripe took ${(i.amount / 100).toFixed(2)} ${i.currency.toUpperCase()} (${id}).` })
      }
    }
  }
  return out
}

/** Payment intents created since `sinceSec`, up to 500 (five pages of 100). */
export async function listStripeIntents(sinceSec: number, env: NodeJS.ProcessEnv = process.env, doFetch: typeof fetch = fetch): Promise<StripeIntent[]> {
  const key = env.STRIPE_API_KEY
  if (!key) throw new Error("STRIPE_API_KEY is not set")
  const all: StripeIntent[] = []
  let after: string | undefined
  for (let page = 0; page < 5; page++) {
    const url = `https://api.stripe.com/v1/payment_intents?limit=100&created[gte]=${sinceSec}${after ? `&starting_after=${after}` : ""}`
    const res = await doFetch(url, { headers: { Authorization: `Bearer ${key}` }, signal: AbortSignal.timeout(10000) })
    if (!res.ok) throw new Error(`Stripe answered ${res.status}`)
    const body: any = await res.json()
    for (const p of body.data ?? []) all.push({ id: p.id, amount: p.amount, currency: p.currency, status: p.status, created: p.created })
    if (!body.has_more || !body.data?.length) break
    after = body.data[body.data.length - 1].id
  }
  return all
}
