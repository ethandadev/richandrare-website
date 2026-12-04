import { listStripeIntents, reconcile, type ShopOrder, type StripeIntent } from "../reconcile"

const now = 1_800_000_000
const pi = (id: string, o: Partial<StripeIntent> = {}): StripeIntent => ({ id, amount: 250000, currency: "hkd", status: "succeeded", created: now - 7200, ...o })
const order = (ids: string[], o: Partial<ShopOrder> = {}): ShopOrder => ({ id: "order_1", display_id: 12, total: 2500, currency: "hkd", paymentIntentIds: ids, ...o })

describe("payment reconciliation", () => {
  it("finds nothing when they agree", () => expect(reconcile([pi("pi_1")], [order(["pi_1"])], now)).toEqual([]))
  it("flags a payment with no order, after a grace period", () => {
    expect(reconcile([pi("pi_9")], [], now).map((m) => m.kind)).toEqual(["paid_no_order"])
    expect(reconcile([pi("pi_9", { created: now - 60 })], [], now)).toEqual([])
  })
  it("ignores unpaid intents that never became orders", () => expect(reconcile([pi("pi_2", { status: "requires_payment_method" })], [], now)).toEqual([]))
  it("flags an order whose payment is not succeeded", () => {
    expect(reconcile([pi("pi_1", { status: "canceled" })], [order(["pi_1"])], now).map((m) => m.kind)).toEqual(["order_not_paid"])
  })
  it("flags an order with no card payment", () => expect(reconcile([], [order([])], now).map((m) => m.kind)).toEqual(["order_not_paid"]))
  it("flags an amount or currency difference", () => {
    expect(reconcile([pi("pi_1", { amount: 100 })], [order(["pi_1"])], now).map((m) => m.kind)).toEqual(["amount_differs"])
    expect(reconcile([pi("pi_1", { currency: "usd" })], [order(["pi_1"])], now).map((m) => m.kind)).toEqual(["amount_differs"])
  })
  it("skips intents outside the window", () => expect(reconcile([], [order(["pi_old"])], now)).toEqual([]))
})

describe("listStripeIntents", () => {
  it("pages through results", async () => {
    const f = jest.fn()
      .mockResolvedValueOnce({ ok: true, json: async () => ({ data: [{ id: "pi_a", amount: 1, currency: "hkd", status: "succeeded", created: 1 }], has_more: true }) })
      .mockResolvedValueOnce({ ok: true, json: async () => ({ data: [{ id: "pi_b", amount: 2, currency: "hkd", status: "succeeded", created: 2 }], has_more: false }) })
    const r = await listStripeIntents(0, { STRIPE_API_KEY: "sk_test_x" } as any, f as any)
    expect(r.map((x) => x.id)).toEqual(["pi_a", "pi_b"])
    expect(f.mock.calls[1][0]).toContain("starting_after=pi_a")
  })
  it("throws without a key or on a Stripe error", async () => {
    await expect(listStripeIntents(0, {} as any)).rejects.toThrow()
    await expect(listStripeIntents(0, { STRIPE_API_KEY: "k" } as any, (async () => ({ ok: false, status: 401 })) as any)).rejects.toThrow("401")
  })
})
