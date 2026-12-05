#!/usr/bin/env node
/**
 * Read-only smoke test of a running RichandRare site. It places no orders and changes nothing.
 *
 *   node scripts/smoke/smoke.mjs --site https://richandrare.hk --api https://api.richandrare.hk --admin https://admin.richandrare.hk
 *
 * Exits 1 and lists every failure. Run it after each production deploy and after DNS or Cloudflare changes.
 */
const args = Object.fromEntries(
  process.argv.slice(2).reduce((acc, a, i, all) => (a.startsWith("--") ? [...acc, [a.slice(2), all[i + 1]]] : acc), [])
)
const site = (args.site || "http://localhost:8000").replace(/\/$/, "")
const api = args.api?.replace(/\/$/, "")
const admin = args.admin?.replace(/\/$/, "")
const LOCALES = ["en", "zh-hk", "zh-cn", "fr", "es", "ja"]
const failures = []
let passed = 0
const check = (ok, msg) => (ok ? passed++ : failures.push(msg))

async function get(url, opts = {}) {
  try {
    const res = await fetch(url, { redirect: "manual", signal: AbortSignal.timeout(20000), ...opts })
    return { res, text: opts.method === "HEAD" ? "" : await res.text() }
  } catch (e) {
    return { res: null, text: "", err: String(e.cause?.code || e.message) }
  }
}

// 1. Each language's home page answers, has a title, a canonical link and the language links.
for (const l of LOCALES) {
  const { res, text, err } = await get(`${site}/${l}`)
  check(res?.status === 200, `/${l} did not return 200 (${res?.status ?? err})`)
  check(/<title>[^<]{3,}/.test(text), `/${l} has no title`)
  check(/rel="canonical"/.test(text), `/${l} has no canonical link`)
  check(/hreflang="x-default"/.test(text), `/${l} has no hreflang links`)
  check(/property="og:image"/.test(text), `/${l} has no og:image`)
}

// 2. Search engine files.
const robots = await get(`${site}/robots.txt`)
check(robots.res?.status === 200 && /Sitemap:/i.test(robots.text), "robots.txt missing or lacks a sitemap line")
check(!/^Disallow:\s*\/\s*$/m.test(robots.text) || /localhost|test\./.test(site), "robots.txt blocks the whole site")
const sm = await get(`${site}/sitemap.xml`)
const urls = [...sm.text.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])
check(sm.res?.status === 200 && urls.length > 20, `sitemap.xml has ${urls.length} addresses`)
check(urls.every((u) => u.startsWith(site)), "sitemap.xml lists addresses on another host")
const sec = await get(`${site}/.well-known/security.txt`)
check(sec.res?.status === 200 && /Contact:/.test(sec.text), "security.txt missing")

// 3. A sample of listed pages, including a product page with a real price and structured data.
const sample = urls.filter((u) => u.includes("/en/")).slice(0, 40)
const product = sample.find((u) => u.includes("/p/")) || urls.find((u) => u.includes("/en/p/"))
for (const u of sample.slice(0, 15)) {
  const { res } = await get(u)
  check(res?.status === 200, `${u} returned ${res?.status}`)
}
if (product) {
  const { res, text } = await get(product)
  check(res?.status === 200, `product page ${product} returned ${res?.status}`)
  check(/application\/ld\+json/.test(text) && /"Product"/.test(text), "product page has no Product structured data")
  check(!/Sample price/i.test(text), "product page shows a sample price")
} else failures.push("no product page found in the sitemap")

// 4. Missing pages answer 404, private pages stay out of search, old paths do not leak.
const miss = await get(`${site}/en/this-page-does-not-exist-${Date.now()}`)
check(miss.res?.status === 404, `unknown page returned ${miss.res?.status}, expected 404`)
for (const path of ["/.env", "/.git/config", "/_next/static/../../package.json"]) {
  const { res } = await get(`${site}${path}`)
  check(res && res.status >= 400, `${path} answered ${res?.status}`)
}

// 5. Security headers on the home page.
const home = await get(`${site}/en`)
for (const h of ["strict-transport-security", "x-content-type-options", "content-security-policy"]) {
  if (site.startsWith("https://")) check(home.res?.headers.has(h), `home page lacks ${h}`)
}
{
  const { res } = await get(site.replace(/^https:/, "http:"))
  if (site.startsWith("https://")) check(res && [301, 302, 307, 308].includes(res.status), `http:// does not redirect to https (${res?.status})`)
}

// 6. Backend: health answers, the admin is not open.
if (api) {
  const { res, text } = await get(`${api}/health`)
  check(res?.status === 200, `${api}/health returned ${res?.status}`)
  const store = await get(`${api}/store/products`)
  check(!store.res || store.res.status >= 400, `${api}/store/products is open to the public (${store.res?.status})`)
}
if (admin) {
  const { res } = await get(`${admin}/app`)
  check(res && res.status !== 200, `${admin}/app answers 200 without sign-in`)
  const { res: r2 } = await get(`${admin}/admin/users`)
  check(r2 && r2.status >= 300, `${admin}/admin/users answers ${r2?.status} without sign-in`)
}

console.log(`${passed} checks passed, ${failures.length} failed`)
for (const f of failures) console.log(`  FAIL ${f}`)
process.exit(failures.length ? 1 : 0)
