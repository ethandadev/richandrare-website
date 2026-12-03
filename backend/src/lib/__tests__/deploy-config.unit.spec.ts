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

describe("test server proxy", () => {
  const root = join(__dirname, "../../../..")
  const snippet = readFileSync(join(root, "deploy/test/Caddyfile.snippet"), "utf8")
  const nginxList = readFileSync(join(root, "deploy/nginx/snippets/cloudflare-realip.conf"), "utf8")
  const cloudflare = [...nginxList.matchAll(/^set_real_ip_from\s+(\S+);/gm)].map((m) => m[1])

  it("only passes on connections from the Cloudflare ranges that nginx trusts", () => {
    const line = snippet.match(/^\s*@not_cloudflare\s+not\s+remote_ip\s+(.+)$/m)
    expect(line).not.toBeNull()
    const allowed = line![1].trim().split(/\s+/)
    expect(cloudflare.length).toBeGreaterThan(10)
    expect(cloudflare.some((r) => r.includes(":"))).toBe(true)
    expect([...allowed].sort()).toEqual([...cloudflare].sort())
  })

  it("answers everyone else with 403", () => {
    expect(snippet).toMatch(/^\s*respond\s+@not_cloudflare\s+403\s*$/m)
  })

  it("never turns off Cloudflare Access for staff routes", () => {
    const overlay = readFileSync(join(root, "deploy/test/compose.test.yml"), "utf8")
    expect(/^\s*CF_ACCESS_DISABLED\s*[=:]\s*"?true/m.test(overlay)).toBe(false)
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

describe("admin host serves uploaded files safely", () => {
  const nginxDir = join(__dirname, "../../../../deploy/nginx")
  const read = (rel: string) => readFileSync(join(nginxDir, rel), "utf8").replace(/^\s*#.*$/gm, "")
  const admin = read("templates/30-admin.conf.template")
  const api = read("templates/20-api.conf.template")

  // Text between the braces of the first block that starts with `head`, or "" when there is none.
  function body(text: string, head: RegExp): string {
    const m = head.exec(text)
    if (!m) return ""
    const open = text.indexOf("{", m.index)
    let depth = 0
    for (let i = open; i < text.length; i++) {
      if (text[i] === "{") depth++
      else if (text[i] === "}" && --depth === 0) return text.slice(open + 1, i)
    }
    return ""
  }

  // What is left when every nested { ... } is cut out: the block's own directives only.
  function ownDirectives(text: string): string {
    let depth = 0
    let out = ""
    for (const ch of text) {
      if (ch === "{") depth++
      else if (ch === "}") depth--
      else if (depth === 0) out += ch
    }
    return out
  }

  const expandSnippets = (text: string) =>
    text.replace(/include \/etc\/nginx\/snippets\/(\S+);/g, (_m, f) => read(`snippets/${f}`))
  const headerNames = (text: string) => [...text.matchAll(/^\s*add_header\s+(\S+)/gm)].map((m) => m[1].toLowerCase())

  const server = body(admin, /^server\s*\{/m)
  const serverOwn = expandSnippets(ownDirectives(server))
  const staticRaw = body(server, /location \^~ \/static\/\s*\{/)
  const staticLocation = expandSnippets(staticRaw)

  it("has its own /static location, so uploads do not fall through to the catch-all", () => {
    expect(staticRaw).not.toBe("")
    expect(staticRaw).toMatch(/set \$upstream backend_pool;/)
    expect(staticRaw).toMatch(/include \/etc\/nginx\/snippets\/proxy\.conf;/)
    expect(staticRaw).toMatch(/limit_except GET HEAD \{ deny all; \}/)
  })

  it("sends a sandbox policy, so an uploaded page gets no script and no origin of its own", () => {
    const csp = /add_header Content-Security-Policy "([^"]+)" always;/.exec(staticRaw)?.[1]
    expect(csp).toBeDefined()
    const directives = csp!.split(";").map((d) => d.trim())
    expect(directives).toContain("sandbox")
    expect(directives).toContain("default-src 'none'")
    expect(directives).toContain("frame-ancestors 'none'")
    expect(csp).not.toMatch(/script-src|allow-scripts|allow-same-origin/)
  })

  it("sends nosniff, so the browser keeps the content type it was given", () => {
    // It comes from the security headers snippet that the location includes again.
    expect(staticLocation).toMatch(/add_header X-Content-Type-Options "nosniff" always;/)
  })

  it("repeats every header of the server block, because add_header in a location replaces them all", () => {
    expect(staticRaw).toMatch(/include \/etc\/nginx\/snippets\/security-headers\.conf;/)
    expect(staticRaw).toMatch(/add_header X-Frame-Options "DENY" always;/)
    expect(staticRaw).toMatch(/add_header X-Robots-Tag "noindex, nofollow" always;/)
    // Same reason: a proxy_hide_header here replaces the server block's one.
    expect(staticRaw).toMatch(/proxy_hide_header X-Frame-Options;/)
    const inLocation = headerNames(staticLocation)
    const atServer = headerNames(serverOwn)
    expect(atServer.length).toBeGreaterThan(0)
    for (const name of atServer) expect([name, inLocation.includes(name)]).toEqual([name, true])
  })

  it("sends every header once, so nothing is doubled by the repeated include", () => {
    const names = headerNames(staticLocation)
    expect(names.filter((n, i) => names.indexOf(n) !== i)).toEqual([])
  })

  it("forces a download for anything that is not a picture, video or 3D file", () => {
    expect(staticRaw).toMatch(/add_header Content-Disposition \$admin_static_disposition always;/)
    const map = body(admin, /map \$uri \$admin_static_disposition\s*\{/)
    expect(map).toMatch(/default\s+"attachment";/)
    // Media types map to an empty value, which sends no Content-Disposition header at all.
    const media = /"~\*\\\.(\([^"]+\))\$"\s+"";/.exec(map)?.[1]
    expect(media).toBeDefined()
    // Same list as the API host, so a type is never shown on one host and downloaded on the other.
    const apiMedia = /location ~\* \^\/static\/\[\^\?\]\+\\\.(\([^)]+\))\$/.exec(api)?.[1]
    expect(apiMedia).toBeDefined()
    expect(media).toBe(apiMedia)
  })

  it("does not let the backend decide how a file is shown", () => {
    expect(staticRaw).toMatch(/proxy_hide_header Content-Security-Policy;/)
    expect(staticRaw).toMatch(/proxy_hide_header Content-Disposition;/)
  })

  it("keeps the Cloudflare Access check at server level, where it also covers /static", () => {
    expect(ownDirectives(server)).toMatch(/if \(\$admin_blocked\)/)
    expect(staticRaw).not.toMatch(/admin_blocked/)
  })
})
