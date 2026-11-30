/** Escapes text for HTML element content and double-quoted attributes. */
export function esc(v: unknown): string {
  return String(v ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
}

/** A single plain address: no spaces, commas, angle brackets or line breaks. */
export function isSingleEmail(v: string): boolean {
  return v.length <= 254 && /^[^\s@,;<>"'()\\]+@[^\s@,;<>"'()\\]+\.[^\s@,;<>"'()\\]+$/.test(v)
}

/** Only http(s) links into our own sites end up in emails. */
export function safeUrl(v: string, allowedOrigins: string[]): string | null {
  try {
    const u = new URL(v)
    if (u.protocol !== "https:" && u.protocol !== "http:") return null
    return allowedOrigins.includes(u.origin) ? u.toString() : null
  } catch {
    return null
  }
}
