import { evaluateOrderRisk, fetchStripeChecks, reviewThreshold, type RiskInput } from "../order-risk"

const base: RiskInput = { total: 3000, reviewAbove: 20000, pickup: false, shippingCountry: "hk", isGuest: false, ordersToday: 1 }
const codes = (o: Partial<RiskInput>) => evaluateOrderRisk({ ...base, ...o }).map((f) => f.code)

describe("order risk flags", () => {
  it("raises nothing for an ordinary order", () => expect(codes({})).toEqual([]))
  it("flags high value", () => expect(codes({ total: 25000 })).toContain("high_value"))
  it("flags billing and delivery country mismatch, not for pickup", () => {
    expect(codes({ billingCountry: "US", shippingCountry: "hk" })).toContain("country_mismatch")
    expect(codes({ billingCountry: "hk", shippingCountry: "HK" })).not.toContain("country_mismatch")
    expect(codes({ billingCountry: "US", pickup: true })).not.toContain("country_mismatch")
  })
  it("flags forwarders and hotels", () => {
    expect(codes({ addressText: "Suite 4, MyUS freight forwarding, Miami" })).toContain("forwarder")
    expect(codes({ addressText: "Hilton Hotel front desk, 1 Road" })).toContain("hotel")
    expect(codes({ addressText: "12 Wyndham Street, Central" })).toEqual([])
  })
  it("flags failed CVC and postcode checks and Radar", () => {
    expect(codes({ cvcCheck: "fail", postalCheck: "fail", radarLevel: "highest" })).toEqual(["radar", "cvc_fail", "avs_fail"])
  })
  it("flags guests and new accounts only on larger orders", () => {
    expect(codes({ isGuest: true, total: 5000 })).toEqual([])
    expect(codes({ isGuest: true, total: 12000 })).toContain("guest_high")
    expect(codes({ accountAgeHours: 2, total: 12000 })).toContain("new_account")
  })
  it("flags repeat orders and disposable emails", () => {
    expect(codes({ ordersToday: 3, email: "a@mailinator.com" })).toEqual(["disposable_email", "repeat_today"])
  })
  it("reads the threshold from the environment", () => {
    expect(reviewThreshold({} as any)).toBe(20000)
    expect(reviewThreshold({ RISK_REVIEW_ABOVE_HKD: "8000" } as any)).toBe(8000)
    expect(reviewThreshold({ RISK_REVIEW_ABOVE_HKD: "-1" } as any)).toBe(20000)
  })
})

describe("Stripe checks", () => {
  const pi = { latest_charge: { billing_details: { address: { country: "US" } }, outcome: { risk_level: "elevated" }, payment_method_details: { card: { country: "GB", checks: { cvc_check: "pass", address_postal_code_check: "fail" } } } } }
  it("reads the card checks", async () => {
    const f = jest.fn().mockResolvedValue({ ok: true, json: async () => pi })
    expect(await fetchStripeChecks("pi_123", { STRIPE_API_KEY: "sk_test_x" } as any, f as any)).toEqual({ billingCountry: "US", cardCountry: "GB", cvcCheck: "pass", postalCheck: "fail", radarLevel: "elevated" })
  })
  it("returns null without a key, with a bad id or on failure", async () => {
    expect(await fetchStripeChecks("pi_123", {} as any)).toBeNull()
    expect(await fetchStripeChecks("../x", { STRIPE_API_KEY: "k" } as any)).toBeNull()
    expect(await fetchStripeChecks("pi_1", { STRIPE_API_KEY: "k" } as any, (async () => { throw new Error("x") }) as any)).toBeNull()
  })
})
