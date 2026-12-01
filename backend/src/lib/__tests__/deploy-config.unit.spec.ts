import { readFileSync } from "node:fs"
import { join } from "node:path"
import { clientIp } from "../rate-limit"

const compose = readFileSync(join(__dirname, "../../../../deploy/compose.yml"), "utf8")

describe("production rate limits", () => {
  it("count per visitor: the live backend trusts the address nginx passes on", () => {
    // Inside the x-backend block, which both backend and worker use.
    const backendBlock = compose.slice(compose.indexOf("x-backend:"), compose.indexOf("services:"))
    expect(backendBlock).toMatch(/TRUST_CLOUDFLARE:\s*"true"/)
  })

  it("never publishes the backend port, which is what makes trusting the header safe", () => {
    const backend = compose.slice(compose.indexOf("\n  backend:"), compose.indexOf("\n  worker:"))
    expect(backend).not.toMatch(/ports:/)
  })

  it("reads the visitor address only when told to", () => {
    const req: any = { headers: { "cf-connecting-ip": "203.0.113.9" }, socket: { remoteAddress: "172.18.0.5" } }
    const before = process.env.TRUST_CLOUDFLARE
    try {
      delete process.env.TRUST_CLOUDFLARE
      expect(clientIp(req)).toBe("172.18.0.5")
      process.env.TRUST_CLOUDFLARE = "true"
      expect(clientIp(req)).toBe("203.0.113.9")
    } finally {
      if (before === undefined) delete process.env.TRUST_CLOUDFLARE
      else process.env.TRUST_CLOUDFLARE = before
    }
  })
})

describe("preview settings stay out of the live server", () => {
  const root = join(__dirname, "../../../..")
  const live = [
    "deploy/compose.yml",
    "deploy/.env.template",
    "deploy/env/backend.env.template",
    "deploy/env/storefront.env.template",
    "storefront/Dockerfile",
  ].map((f) => [f, readFileSync(join(root, f), "utf8")] as const)

  it("never turns on the localhost preview mode, which loosens the CSP and opens the /app shortcut", () => {
    for (const [f, text] of live) expect([f, /PREVIEW_ON_LOCALHOST/.test(text)]).toEqual([f, false])
  })

  it("never turns off Cloudflare Access for staff routes", () => {
    for (const [f, text] of live) expect([f, /^\s*CF_ACCESS_DISABLED\s*[=:]\s*"?true/m.test(text)]).toEqual([f, false])
  })

  it("keeps the preview reachable from this computer only", () => {
    const preview = readFileSync(join(root, "preview/compose.yml"), "utf8")
    const published = [...preview.matchAll(/"([\d.]*:?\d+:\d+)"/g)].map((m) => m[1])
    expect(published.length).toBeGreaterThan(0)
    for (const p of published) expect(p.startsWith("127.0.0.1:")).toBe(true)
  })
})
