import { assertRingSize, needsRingSize, assertNotFree, assertNotSamplePrice, assertPaymentMatchesTotal, samplePricesAllowed, assertQuantity, assertRealPayment, assertSellableOnline } from "../cart-rules"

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

  describe("payment covers the order", () => {
    const paid = (amount: unknown, extra: Record<string, unknown> = {}) => ({
      total: 50000,
      currency_code: "hkd",
      payment_collection: {
        amount,
        currency_code: "hkd",
        payment_sessions: [{ amount, currency_code: "hkd", status: "authorized" }],
        ...extra,
      },
    })

    it("accepts a payment for exactly the total", () => {
      expect(() => assertPaymentMatchesTotal(paid(50000) as any)).not.toThrow()
      expect(() => assertPaymentMatchesTotal(paid("50000") as any)).not.toThrow()
      expect(() => assertPaymentMatchesTotal(paid({ numeric: 50000 }) as any)).not.toThrow()
    })

    it("refuses a payment set up for less, or more, than the total", () => {
      expect(() => assertPaymentMatchesTotal(paid(1) as any)).toThrow(/changed after payment/)
      expect(() => assertPaymentMatchesTotal(paid(49999.99) as any)).toThrow()
      expect(() => assertPaymentMatchesTotal(paid(100000) as any)).toThrow()
    })

    it("refuses a collection that matches when its session does not", () => {
      const cart = paid(50000, { payment_sessions: [{ amount: 1, currency_code: "hkd", status: "authorized" }] })
      expect(() => assertPaymentMatchesTotal(cart as any)).toThrow()
    })

    it("refuses a payment in another currency", () => {
      expect(() => assertPaymentMatchesTotal(paid(50000, { currency_code: "jpy" }) as any)).toThrow()
    })

    it("refuses a non-zero bag with no payment at all", () => {
      expect(() => assertPaymentMatchesTotal({ total: 50000, currency_code: "hkd", payment_collection: null })).toThrow()
      expect(() => assertPaymentMatchesTotal({ total: Number.NaN, currency_code: "hkd", payment_collection: null })).toThrow()
    })

    it("ignores cancelled sessions and lets a free bag through", () => {
      const cart = paid(50000, {
        payment_sessions: [
          { amount: 1, currency_code: "hkd", status: "canceled" },
          { amount: 50000, currency_code: "hkd", status: "authorized" },
        ],
      })
      expect(() => assertPaymentMatchesTotal(cart as any)).not.toThrow()
      expect(() => assertPaymentMatchesTotal({ total: 0, currency_code: "hkd", payment_collection: null })).not.toThrow()
    })
  })

  describe("nothing goes out for free", () => {
    it("accepts priced lines and a total above zero", () => {
      expect(() => assertNotFree({ total: 50000, items: [{ title: "Ring", unit_price: 50000 }] })).not.toThrow()
    })

    it("refuses a line priced at zero, below zero or with no price", () => {
      for (const unit_price of [0, -1, null, "abc"]) {
        expect(() => assertNotFree({ total: 50000, items: [{ product_title: "Ring", unit_price: unit_price as any }] })).toThrow(/Ring has no price/)
      }
    })

    it("refuses an order whose total is zero, such as a 100% discount", () => {
      expect(() => assertNotFree({ total: 0, items: [{ title: "Ring", unit_price: 50000 }] })).toThrow(/no amount/)
    })
  })

  describe("sample prices", () => {
    it("are refused on the live shop and allowed in preview", () => {
      expect(samplePricesAllowed({ NODE_ENV: "production" })).toBe(false)
      expect(samplePricesAllowed({ NODE_ENV: "development" })).toBe(true)
      expect(() => assertNotSamplePrice("Ring", { sample_price: true }, { NODE_ENV: "production" })).toThrow(/sample price/)
      expect(() => assertNotSamplePrice("Ring", { sample_price: true }, { NODE_ENV: "development" })).not.toThrow()
      expect(() => assertNotSamplePrice("Ring", { facts_draft: true }, { NODE_ENV: "production" })).not.toThrow()
    })
  })
})

describe("ring size", () => {
  const ring = { categories: [{ handle: "rings" }], variants: [{}] }
  it("is needed for a ring with one variant, not for other pieces or rings sold in sizes", () => {
    expect(needsRingSize(ring)).toBe(true)
    expect(needsRingSize({ categories: [{ handle: "necklace" }], variants: [{}] })).toBe(false)
    expect(needsRingSize({ ...ring, variants: [{}, {}] })).toBe(false)
  })
  it("accepts HK 8 to 22 and unsure, refuses anything else", () => {
    for (const s of ["8", "12", "22", "unsure"]) expect(() => assertRingSize("Ring", ring, { ring_size: s })).not.toThrow()
    for (const s of [undefined, "", "7", "23", "12; drop", 12, null]) expect(() => assertRingSize("Ring", ring, { ring_size: s })).toThrow()
    expect(() => assertRingSize("Ring", ring, null)).toThrow()
  })
  it("does not ask other pieces for a size", () => {
    expect(() => assertRingSize("Necklace", { categories: [{ handle: "necklace" }], variants: [{}] }, null)).not.toThrow()
  })
})
