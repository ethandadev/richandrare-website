import { rateLimit } from "../rate-limit"

const call = (mw: any, body: any, ip = "1.1.1.1") => {
  let status = 200
  const res: any = { setHeader() {}, status(c: number) { status = c; return { json() {} } } }
  let passed = false
  mw({ body, headers: {}, socket: { remoteAddress: ip } }, res, () => { passed = true })
  return passed ? 200 : status
}

describe("rate limit", () => {
  it("counts password resets per address, read from `identifier`", () => {
    const mw = rateLimit(`t-reset-${Math.round(performance.now())}`, 3, 60_000, { perEmail: true })
    const codes = [1, 2, 3, 4].map((i) => call(mw, { identifier: "Victim@Example.com" }, `10.0.0.${i}`))
    expect(codes).toEqual([200, 200, 200, 429])
    expect(call(mw, { identifier: "someone-else@example.com" })).toBe(200)
  })

  it("still reads `email` for sign-in", () => {
    const mw = rateLimit(`t-login-${Math.round(performance.now())}`, 1, 60_000, { perEmail: true })
    expect(call(mw, { email: "a@b.co" }, "1.1.1.1")).toBe(200)
    expect(call(mw, { email: "a@b.co" }, "2.2.2.2")).toBe(429)
  })
})
