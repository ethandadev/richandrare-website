#!/usr/bin/env node
/**
 * Security checks on a production build of the storefront.
 *
 *   node scripts/security/check-storefront.mjs --url http://127.0.0.1:8000 --dir storefront/.next
 *
 * With --dir, the built files are checked for source maps and secret keys.
 * With --url, a running `next start` is checked for its security headers and for
 * paths that must never answer. Exits 1 and lists every failure.
 */
import { readdirSync, readFileSync, statSync } from "node:fs"
import { join } from "node:path"

const args = Object.fromEntries(
  process.argv.slice(2).reduce((acc, a, i, all) => (a.startsWith("--") ? [...acc, [a.slice(2), all[i + 1]]] : acc), [])
)
const failures = []
const fail = (msg) => failures.push(msg)

// Shapes of real secret keys. Publishable keys (pk_) are meant for the browser.
const SECRET_SHAPES = [
  [/sk_(live|test)_[0-9A-Za-z]{10,}/, "Stripe secret key"],
  [/rk_(live|test)_[0-9A-Za-z]{10,}/, "Stripe restricted key"],
  [/whsec_[0-9A-Za-z]{10,}/, "Stripe webhook secret"],
  [/\bre_[0-9A-Za-z]{8,}_[0-9A-Za-z]{10,}/, "Resend API key"],
  [/-----BEGIN [A-Z ]*PRIVATE KEY-----/, "private key"],
  [/postgres(ql)?:\/\/[^\s"'`:]+:[^\s"'`@]+@/, "database address with password"],
  [/redis:\/\/:[^\s"'`@]+@/, "Redis address with password"],
  [/AKIA[0-9A-Z]{16}/, "AWS access key"],
]

function* files(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name)
    if (statSync(p).isDirectory()) yield* files(p)
    else yield p
  }
}

if (args.dir) {
  // Only what is sent to browsers: the static chunks.
  const pub = join(args.dir, "static")
  let scanned = 0
  for (const f of files(pub)) {
    if (f.endsWith(".map")) fail(`source map shipped to browsers: ${f}`)
    if (!/\.(js|css|html|json|txt)$/.test(f)) continue
    scanned++
    const text = readFileSync(f, "utf8")
    for (const [re, what] of SECRET_SHAPES) if (re.test(text)) fail(`${what} in browser file ${f}`)
  }
  if (!scanned) fail(`no built files found under ${pub}`)
}

async function get(path, headers = {}) {
  // Joined as text: new URL("//host", base) would leave this site.
  return fetch(args.url.replace(/\/$/, "") + path, { redirect: "manual", headers, signal: AbortSignal.timeout(20_000) })
}

if (args.url) {
  const res = await get("/en")
  const h = res.headers
  const csp = h.get("content-security-policy") || ""
  const directive = (name) => (csp.split(";").map((d) => d.trim()).find((d) => d.startsWith(name + " ")) || "").split(/\s+/).slice(1)

  if (!csp) fail("no Content-Security-Policy header")
  else {
    if (!directive("frame-ancestors").includes("'none'")) fail("CSP frame-ancestors is not 'none'")
    if (!directive("object-src").includes("'none'")) fail("CSP object-src is not 'none'")
    if (!directive("base-uri").length) fail("CSP has no base-uri")
    if (!directive("form-action").length) fail("CSP has no form-action")
    if (directive("script-src").includes("'unsafe-eval'")) fail("CSP allows 'unsafe-eval' in a production build")
    if (directive("script-src").some((s) => s === "*" || s === "https:" || s === "http:" || s === "data:")) fail("CSP script-src allows any host")
    if (directive("default-src").some((s) => s === "*")) fail("CSP default-src is *")
    if (!/upgrade-insecure-requests/.test(csp)) fail("CSP has no upgrade-insecure-requests")
    if (/http:\/\//.test(csp)) fail("CSP names a plain http:// address in a production build")
  }
  const expect = {
    "x-content-type-options": /^nosniff$/i,
    "x-frame-options": /^deny$/i,
    "referrer-policy": /^(strict-origin-when-cross-origin|strict-origin|no-referrer|same-origin)$/,
    "strict-transport-security": /max-age=(\d{8,}|[3-9]\d{7})/,
    "permissions-policy": /camera=\(\)/,
  }
  for (const [name, re] of Object.entries(expect)) {
    const v = h.get(name)
    if (!v) fail(`no ${name} header`)
    else if (!re.test(v)) fail(`${name} is "${v}"`)
  }
  if (h.get("x-powered-by")) fail(`x-powered-by header is sent ("${h.get("x-powered-by")}")`)

  // Files that must never be served.
  for (const p of ["/.env", "/.env.local", "/.env.production", "/.git/config", "/.git/HEAD", "/package.json", "/next.config.ts", "/.next/server/app-paths-manifest.json", "/server.js"]) {
    const r = await get(p)
    const body = r.status === 200 ? await r.text() : ""
    if (r.status === 200 && body.length && !/<html/i.test(body)) fail(`${p} is served (200)`)
  }

  // The /app shortcut to the staff admin exists only for development and the local preview.
  for (const p of ["/app", "/en/app", "/app/login"]) {
    const r = await get(p, { host: "localhost", "x-forwarded-host": "localhost" })
    const loc = r.headers.get("location") || ""
    if (r.status >= 300 && r.status < 400 && /:9000|backend/.test(loc)) fail(`${p} redirects to the backend (${loc}) in a production build`)
  }

  // Redirects only ever go to this site.
  for (const p of ["//evil.example/", "/\\evil.example/", "/%2F%2Fevil.example/", "/en//evil.example"]) {
    const r = await get(p)
    const loc = r.headers.get("location") || ""
    if (r.status >= 300 && r.status < 400 && /evil\.example/.test(new URL(loc, args.url).host)) fail(`${p} redirects off the site to ${loc}`)
  }
}

if (!args.dir && !args.url) {
  console.error("Usage: check-storefront.mjs [--dir storefront/.next] [--url http://127.0.0.1:8000]")
  process.exit(2)
}
if (failures.length) {
  console.error(`Storefront security checks failed:\n- ${failures.join("\n- ")}`)
  process.exit(1)
}
console.log("Storefront security checks passed.")
