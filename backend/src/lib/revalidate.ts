/**
 * Tells the storefront to drop its cached copy of changed content so edits in
 * the admin show on the site within seconds. Callers in the server need not wait;
 * scripts should, since they exit as soon as they return.
 */
export function revalidateStorefront(tags: string[]): Promise<unknown> {
  const url = process.env.STOREFRONT_URL
  const secret = process.env.REVALIDATE_SECRET
  if (!url || !secret) return Promise.resolve()
  return fetch(`${url.replace(/\/$/, "")}/api/revalidate`, {
    method: "POST",
    headers: { "content-type": "application/json", "x-revalidate-secret": secret },
    body: JSON.stringify({ tags }),
  }).catch(() => undefined)
}
