import { assertQuantity, assertRealPayment, assertSellableOnline } from "../cart-rules"

describe("cart rules", () => {
  it("accepts whole quantities from 1 to 5", () => {
    for (const q of [1, 2, 5]) expect(() => assertQuantity(q)).not.toThrow()
  })

  it("refuses zero, negative, fractional, huge and non-numeric quantities", () => {
    for (const q of [0, -1, 0.5, 0.001, 6, 1e12, NaN, "1; drop", null]) expect(() => assertQuantity(q)).toThrow()
  })

  it("allows zero only when removing a line", () => {
    expect(() => assertQuantity(0, { allowZero: true })).not.toThrow()
    expect(() => assertQuantity(-1, { allowZero: true })).toThrow()
  })

  it("refuses price-on-request pieces", () => {
    expect(() => assertSellableOnline("Ring", { price_on_request: true })).toThrow()
    expect(() => assertSellableOnline("Ring", { price_on_request: false })).not.toThrow()
    expect(() => assertSellableOnline("Ring", null)).not.toThrow()
  })

  describe("payment provider", () => {
    const env = { ...process.env }
    afterEach(() => {
      process.env = { ...env }
    })

    it("refuses the no-money test provider on the live shop", () => {
      process.env.NODE_ENV = "production"
      delete process.env.ALLOW_MANUAL_PAYMENTS
      expect(() => assertRealPayment(["pp_system_default"])).toThrow()
      expect(() => assertRealPayment(["pp_stripe_stripe"])).not.toThrow()
    })

    it("allows it in development", () => {
      process.env.NODE_ENV = "development"
      expect(() => assertRealPayment(["pp_system_default"])).not.toThrow()
    })
  })
})
