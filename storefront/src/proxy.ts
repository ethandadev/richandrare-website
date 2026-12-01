import { NextResponse, type NextRequest } from "next/server"
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n"

/**
 * Every page lives under a language prefix (/en/, /zh-hk/ ...). A visitor who
 * arrives without one goes to the language they chose before, otherwise to
 * English. The browser language is only used to suggest a switch, never to
 * redirect, so links shared between people always open the same page.
 */
/**
 * The /app shortcut exists only for development and the Docker preview. On the live
 * server it would point at the internal backend address, so it stays off there even
 * if a request ever arrived with a localhost Host header.
 */
function localAdminRedirect() {
  return process.env.NODE_ENV !== "production" || process.env.PREVIEW_ON_LOCALHOST === "true"
}

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl
  const parts = pathname.split("/")
  const first = parts[1]
  // On a local preview, /app (with or without a language) is the staff admin on the backend.
  // Only for localhost, so the public site never points at the admin address.
  const appAt = first === "app" ? 1 : isLocale(first) && parts[2] === "app" ? 2 : 0
  if (appAt && localAdminRedirect() && /^(localhost|127\.0\.0\.1)$/.test(req.nextUrl.hostname)) {
    const admin = new URL(process.env.MEDUSA_BACKEND_URL || "http://localhost:9000")
    admin.pathname = "/" + parts.slice(appAt).join("/")
    admin.search = req.nextUrl.search
    return NextResponse.redirect(admin, 307)
  }
  if (isLocale(first)) {
    // Passed on to the page as a request header, so not-found pages can pick the language.
    const headers = new Headers(req.headers)
    headers.set("x-rr-locale", first)
    return NextResponse.next({ request: { headers } })
  }
  const saved = req.cookies.get("rr_locale")?.value
  const locale: Locale = isLocale(saved) ? saved : DEFAULT_LOCALE
  const url = req.nextUrl.clone()
  url.pathname = `/${locale}${pathname === "/" ? "" : pathname}`
  return NextResponse.redirect(url, 307)
}

export const config = {
  matcher: ["/((?!api|_next|favicon|icon|apple-icon|logo|og|robots|sitemap|.*\\.[a-z0-9]+$).*)"],
}
