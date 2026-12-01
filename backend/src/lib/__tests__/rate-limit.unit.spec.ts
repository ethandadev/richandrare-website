import { rateKey, rateLimit, rateLimitKeyCount } from "../rate-limit"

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

  it("counts IPv6 visitors per /64, so rotating addresses does not reset the count", () => {
    expect(rateKey("2001:db8:abcd:12:1::7")).toBe("2001:db8:abcd:12::/64")
    expect(rateKey("2001:0db8:abcd:0012:ffff:ffff:ffff:ffff")).toBe("2001:db8:abcd:12::/64")
    expect(rateKey("2001:db8::1")).toBe("2001:db8:0:0::/64")
    expect(rateKey("203.0.113.9")).toBe("203.0.113.9")
    expect(rateKey("::ffff:203.0.113.9")).toBe("203.0.113.9")

    const mw = rateLimit(`t-v6-${Math.round(performance.now())}`, 2, 60_000)
    const codes = ["2001:db8:1:2::a", "2001:db8:1:2::b", "2001:db8:1:2:dead:beef:0:1"].map((ip) => call(mw, {}, ip))
    expect(codes).toEqual([200, 200, 429])
    expect(call(mw, {}, "2001:db8:1:3::a")).toBe(200)
  })
})

describe("rate limit memory", () => {
  it("keeps a fixed number of counters, however many made-up emails arrive", () => {
    const mw = rateLimit(`t-flood-${Math.round(performance.now())}`, 10, 60 * 60_000, { perEmail: true })
    for (let i = 0; i < 60_000; i++) call(mw, { email: `x${i}@flood.test` })
    expect(rateLimitKeyCount()).toBeLessThanOrEqual(50_000)
  })
})
