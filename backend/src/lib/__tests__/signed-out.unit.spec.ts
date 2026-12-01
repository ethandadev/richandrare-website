import { isRevoked, issuedAt } from "../signed-out"

const bearer = (payload: object) => `Bearer h.${Buffer.from(JSON.stringify(payload)).toString("base64url")}.s`

describe("signing out ends old tokens", () => {
  it("reads when a token was issued", () => {
    expect(issuedAt(bearer({ iat: 1700000000 }))).toBe(1700000000)
    expect(issuedAt(undefined)).toBeNull()
    expect(issuedAt("Bearer nonsense")).toBeNull()
  })

  it("refuses a token from before the sign-out and keeps a newer one", () => {
    const out = Date.parse("2026-11-30T12:00:00.500Z")
    expect(isRevoked(out / 1000 - 3600, out)).toBe(true)
    expect(isRevoked(Math.floor(out / 1000) + 1, out)).toBe(false)
    // Signed straight back in within the same second: kept.
    expect(isRevoked(Math.floor(out / 1000), out)).toBe(false)
  })

  it("leaves customers who never signed out alone, and refuses unreadable tokens after one", () => {
    expect(isRevoked(1700000000, null)).toBe(false)
    expect(isRevoked(null, Date.now())).toBe(true)
  })
})
