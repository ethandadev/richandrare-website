import "server-only"
import { cookies, headers as requestHeaders } from "next/headers"
import { MEDUSA_LOCALE, type Locale } from "./i18n"

const BACKEND = (process.env.MEDUSA_BACKEND_URL || "http://localhost:9000").replace(/\/$/, "")
const PUBLISHABLE_KEY = process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY || ""

export const CART_COOKIE = "rr_cart"
export const AUTH_COOKIE = "rr_auth"

export class MedusaError extends Error {
  constructor(message: string, public status: number, public type?: string) {
    super(message)
  }
}

type Options = {
  method?: "GET" | "POST" | "DELETE"
  body?: unknown
  query?: Record<string, string | number | boolean | string[] | undefined>
  locale?: Locale
  /** Seconds to cache a public catalogue response; omit for live data (cart, account). */
  revalidate?: number
  tags?: string[]
  auth?: boolean
  /** Extra request headers, such as the visitor's Turnstile token. */
  headers?: Record<string, string>
}

function buildQuery(query: Options["query"]): string {
  if (!query) return ""
  const p = new URLSearchParams()
  for (const [k, v] of Object.entries(query)) {
    if (v === undefined || v === "") continue
    if (Array.isArray(v)) v.forEach((x) => p.append(k.endsWith("[]") ? k : `${k}[]`, x))
    else p.set(k, String(v))
  }
  const s = p.toString()
  return s ? `?${s}` : ""
}

/** Server-side call to the Medusa store API. Customer tokens never reach the browser. */
export async function medusa<T = any>(path: string, opts: Options = {}): Promise<T> {
  const headers: Record<string, string> = {
    "x-publishable-api-key": PUBLISHABLE_KEY,
    accept: "application/json",
  }
  Object.assign(headers, opts.headers)
  if (opts.body !== undefined) headers["content-type"] = "application/json"
  const ml = opts.locale ? MEDUSA_LOCALE[opts.locale] : null
  if (ml) headers["x-medusa-locale"] = ml
  if (opts.auth) {
    const token = (await cookies()).get(AUTH_COOKIE)?.value
    if (token) headers.authorization = `Bearer ${token}`
  }
  const cacheable = opts.revalidate !== undefined && !opts.auth && (opts.method ?? "GET") === "GET"
  if (!cacheable) {
    // Pass the visitor's address on, so the backend's rate limits count per visitor and not per storefront.
    const ip = (await requestHeaders()).get("cf-connecting-ip")
    if (ip) headers["cf-connecting-ip"] = ip
  }
  const res = await fetch(`${BACKEND}${path}${buildQuery(opts.query)}`, {
    method: opts.method ?? "GET",
    headers,
    body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
    ...(cacheable ? { next: { revalidate: opts.revalidate, tags: opts.tags } } : { cache: "no-store" as const }),
  })
  const text = await res.text()
  const data = text ? JSON.parse(text) : {}
  if (!res.ok) throw new MedusaError(data?.message || `Request failed (${res.status})`, res.status, data?.type)
  return data as T
}
