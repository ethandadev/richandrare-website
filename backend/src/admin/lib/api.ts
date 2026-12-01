/** Same-origin calls to the backend from admin screens, using the staff session cookie. */
export async function api<T = any>(path: string, init: RequestInit & { json?: unknown } = {}): Promise<T> {
  const { json, ...rest } = init
  const res = await fetch(path, {
    credentials: "include",
    ...rest,
    headers: { ...(json !== undefined ? { "content-type": "application/json" } : {}), ...(rest.headers || {}) },
    body: json !== undefined ? JSON.stringify(json) : rest.body,
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw Object.assign(new Error((data as any)?.message || `Request failed (${res.status})`), { status: res.status, data })
  return data as T
}

export const SITE_LOCALES = [
  { code: "zh-HK", label: "繁體中文" },
  { code: "zh-CN", label: "简体中文" },
  { code: "fr-FR", label: "Français" },
  { code: "es-ES", label: "Español" },
  { code: "ja-JP", label: "日本語" },
] as const
