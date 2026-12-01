#!/usr/bin/env node
/**
 * npm audit of the packages that run on the live server (dev tools left out).
 *
 *   node scripts/security/audit.mjs backend
 *
 * Fails on any high or critical advisory, except those listed in ACCEPTED with
 * the reason they cannot reach the live site. Every accepted entry names the
 * advisories it covers, so a new advisory on the same package still fails.
 */
import { execFileSync } from "node:child_process"

const ACCEPTED = {
  backend: {
    // Vite and its dev server only build the staff admin. The live server serves the
    // finished files and never starts Vite. The fix is a major Vite upgrade that
    // Medusa has to ship first; Dependabot will open it.
    vite: ["GHSA-4w7w-66w2-5vf9", "GHSA-9jrq-w75r-8gcw", "GHSA-rq7h-c2jc-7f22", "GHSA-fx2h-pf6j-xcff"],
    "launch-editor": ["GHSA-v6wh-96g9-6wx3", "GHSA-698v-4r3x-3vcv", "GHSA-r825-w8mm-5pxw", "GHSA-587h-7wmj-h5pm"],
  },
  storefront: {},
}

const app = process.argv[2]
if (!ACCEPTED[app]) {
  console.error("Usage: audit.mjs backend|storefront")
  process.exit(2)
}

let out
try {
  out = execFileSync("npm", ["audit", "--omit=dev", "--json"], { cwd: app, encoding: "utf8", maxBuffer: 64 << 20 })
} catch (e) {
  out = e.stdout // npm audit exits 1 when it finds anything
}
const report = JSON.parse(out)
if (report.error) {
  console.error(`npm audit could not run: ${report.error.summary || JSON.stringify(report.error)}`)
  process.exit(1)
}

const accepted = ACCEPTED[app]
const problems = []
for (const [name, v] of Object.entries(report.vulnerabilities || {})) {
  if (!["high", "critical"].includes(v.severity)) continue
  // Advisories found directly in this package; ones inherited from a dependency are reported there.
  const own = v.via.filter((x) => typeof x === "object" && ["high", "critical"].includes(x.severity))
  for (const adv of own) {
    const id = (adv.url || "").split("/").pop()
    // An advisory may be listed under the package that pulls it in, so match on the id.
    if (Object.values(accepted).flat().includes(id)) continue
    problems.push(`${name}: ${adv.title} (${adv.severity}, ${adv.url})`)
  }
}

if (problems.length) {
  console.error(`${app}: ${problems.length} high or critical advisories in live packages:\n- ${problems.join("\n- ")}`)
  process.exit(1)
}
console.log(`${app}: no high or critical advisories in live packages (accepted: ${Object.keys(accepted).join(", ") || "none"}).`)
