import { checkStripe, secretOrFail } from "../config-checks"

const strong = "x".repeat(40)

describe("start-up secret checks", () => {
  it("uses the development secret only in development and test", () => {
    expect(secretOrFail("JWT_SECRET", { NODE_ENV: "development" })).toBe("dev-only-jwt-secret")
    expect(secretOrFail("JWT_SECRET", { NODE_ENV: "test" })).toBe("dev-only-jwt-secret")
  })

  it("refuses to start live without a strong secret", () => {
    expect(() => secretOrFail("JWT_SECRET", { NODE_ENV: "production" })).toThrow()
    expect(() => secretOrFail("JWT_SECRET", { NODE_ENV: "production", JWT_SECRET: "short" })).toThrow()
    expect(() => secretOrFail("JWT_SECRET", { NODE_ENV: "production", JWT_SECRET: "dev-only-jwt-secret" })).toThrow()
    expect(secretOrFail("JWT_SECRET", { NODE_ENV: "production", JWT_SECRET: strong })).toBe(strong)
  })

  it("refuses the development secret when NODE_ENV is something else, such as staging", () => {
    expect(() => secretOrFail("COOKIE_SECRET", { NODE_ENV: "staging" })).toThrow()
  })

  it("refuses a live Stripe key until launch is approved", () => {
    expect(() => checkStripe({ NODE_ENV: "development", STRIPE_API_KEY: "sk_live_abc" })).toThrow()
    expect(() => checkStripe({ NODE_ENV: "development", STRIPE_API_KEY: "sk_test_abc" })).not.toThrow()
  })

  it("needs the webhook secret on the live shop", () => {
    expect(() => checkStripe({ NODE_ENV: "production", STRIPE_API_KEY: "sk_test_abc" })).toThrow()
    expect(() => checkStripe({ NODE_ENV: "production", STRIPE_API_KEY: "sk_test_abc", STRIPE_WEBHOOK_SECRET: "whsec_0123456789abc" })).not.toThrow()
  })
})
