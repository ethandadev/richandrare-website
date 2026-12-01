"use client"

import { useEffect } from "react"
import { usePathname, useSearchParams } from "next/navigation"

/** Marks the page as loading (a gold line drawing in from the left, main aria-busy) from a link press until the new page shows. */
export function setNavPending(on: boolean) {
  const root = document.documentElement
  const main = document.getElementById("main")
  if (on) { root.setAttribute("data-nav-pending", ""); main?.setAttribute("aria-busy", "true") }
  else { root.removeAttribute("data-nav-pending"); main?.removeAttribute("aria-busy") }
}

export function NavPending() {
  const pathname = usePathname()
  const search = useSearchParams()
  // The new page is on screen.
  useEffect(() => setNavPending(false), [pathname, search])

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return
      const url = new URL(a.href, location.href)
      if (url.origin !== location.origin || url.pathname.startsWith("/api")) return
      if (url.pathname === location.pathname && url.search === location.search) return
      // A filter chip shows as chosen at once, not when the list arrives.
      if (a.classList.contains("chip")) {
        a.parentElement?.querySelectorAll(".chip[aria-current]").forEach((c) => c.removeAttribute("aria-current"))
        a.setAttribute("aria-current", "true")
      }
      setNavPending(true)
      clearTimeout(timer)
      timer = setTimeout(() => setNavPending(false), 15000)
    }
    document.addEventListener("click", onClick)
    return () => { document.removeEventListener("click", onClick); clearTimeout(timer) }
  }, [])
  return null
}
