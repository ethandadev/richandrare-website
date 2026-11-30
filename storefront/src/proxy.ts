import { NextResponse, type NextRequest } from "next/server"
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n"

/**
 * Every page lives under a language prefix (/en/, /zh-hk/ ...). A visitor who
 * arrives without one goes to the language they chose before, otherwise to
 * English. The browser language is only used to suggest a switch, never to
 * redirect, so links shared between people always open the same page.
 */
export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl
  const first = pathname.split("/")[1]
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
