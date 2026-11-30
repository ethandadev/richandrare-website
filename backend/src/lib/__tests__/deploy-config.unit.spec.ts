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
