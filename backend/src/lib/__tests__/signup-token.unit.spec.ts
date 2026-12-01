import jwt from "jsonwebtoken"
import { makeSignupToken, readSignupToken } from "../signup-token"

const claims = { email: "a@b.co", first_name: "A", last_name: "B", locale: "en" }

describe("sign-up links", () => {
  it("reads back what it signed", () => {
    expect(readSignupToken(makeSignupToken(claims, "s1"), "s1")).toEqual(claims)
  })
  it("refuses another secret, another purpose and an expired link", () => {
    expect(readSignupToken(makeSignupToken(claims, "s1"), "s2")).toBeNull()
    expect(readSignupToken(jwt.sign({ ...claims, purpose: "reset" }, "s1"), "s1")).toBeNull()
    expect(readSignupToken(jwt.sign({ ...claims, purpose: "rr-signup", exp: Math.floor(Date.now() / 1000) - 10 }, "s1"), "s1")).toBeNull()
  })
  it("refuses an unsigned token", () => {
    expect(readSignupToken(jwt.sign({ ...claims, purpose: "rr-signup" }, "", { algorithm: "none" } as any), "s1")).toBeNull()
  })
})
