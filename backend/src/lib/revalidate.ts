/**
 * Tells the storefront to drop its cached copy of changed content so edits in
 * the admin show on the site within seconds. Fire and forget.
 */
export function revalidateStorefront(tags: string[]) {
  const url = process.env.STOREFRONT_URL
  const secret = process.env.REVALIDATE_SECRET
  if (!url || !secret) return
  fetch(`${url.replace(/\/$/, "")}/api/revalidate`, {
    method: "POST",
    headers: { "content-type": "application/json", "x-revalidate-secret": secret },
    body: JSON.stringify({ tags }),
  }).catch(() => undefined)
}
