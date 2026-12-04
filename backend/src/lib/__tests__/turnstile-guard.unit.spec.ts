import { requireTurnstile } from "../turnstile-guard"

const run = async (body: unknown) => {
  const req: any = { body, headers: {}, socket: { remoteAddress: "203.0.113.9" } }
  const res: any = { statusCode: 200, status(c: number) { this.statusCode = c; return this }, json(b: unknown) { this.body = b; return this } }
  const next = jest.fn()
  await requireTurnstile()(req, res, next)
  return { req, res, next }
}

describe("Turnstile guard on public forms", () => {
  const env = { ...process.env }
  const realFetch = global.fetch
  afterEach(() => { process.env = { ...env }; global.fetch = realFetch })

  it("lets requests through in development when no secret is set, and removes the token", async () => {
    delete process.env.TURNSTILE_SECRET_KEY
    ;(process.env as any).NODE_ENV = "test"
    const { next, req } = await run({ email: "a@b.co", turnstile_token: "x" })
    expect(next).toHaveBeenCalled()
    expect(req.body.turnstile_token).toBeUndefined()
  })

  it("refuses everything in production when no secret is set", async () => {
    delete process.env.TURNSTILE_SECRET_KEY
    ;(process.env as any).NODE_ENV = "production"
    const { next, res } = await run({ email: "a@b.co", turnstile_token: "x" })
    expect(next).not.toHaveBeenCalled()
    expect(res.statusCode).toBe(400)
  })

  it("refuses a request with no token when a secret is set", async () => {
    process.env.TURNSTILE_SECRET_KEY = "secret"
    global.fetch = jest.fn() as any
    const { next, res } = await run({ email: "a@b.co" })
    expect(next).not.toHaveBeenCalled()
    expect(res.statusCode).toBe(400)
    expect(global.fetch).not.toHaveBeenCalled()
  })

  it("asks Cloudflare and follows its answer", async () => {
    process.env.TURNSTILE_SECRET_KEY = "secret"
    global.fetch = jest.fn().mockResolvedValueOnce({ json: async () => ({ success: true }) }).mockResolvedValueOnce({ json: async () => ({ success: false }) }) as any
    const good = await run({ turnstile_token: "t1" })
    expect(good.next).toHaveBeenCalled()
    const bad = await run({ turnstile_token: "t2" })
    expect(bad.next).not.toHaveBeenCalled()
    expect(bad.res.statusCode).toBe(400)
  })

  it("refuses when Cloudflare cannot be reached", async () => {
    process.env.TURNSTILE_SECRET_KEY = "secret"
    global.fetch = jest.fn().mockRejectedValue(new Error("down")) as any
    const { next, res } = await run({ turnstile_token: "t" })
    expect(next).not.toHaveBeenCalled()
    expect(res.statusCode).toBe(400)
  })
})
