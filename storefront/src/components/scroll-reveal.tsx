"use client"

import { useEffect } from "react"

/** Things that ease in once, the first time they come up the screen. Everything else on the page stays still. */
const TEXT = ".h-block > *, .h-services > *, .h-caption, .h-pair-name, .h-pair-item .h-link, .h-feature-copy"
const PICTURE = ".h-pair-pic, .h-feature-pic, .h-piecebox-pic"

/**
 * Eases the home page sections in as they are scrolled to: text rises a few pixels and fades in, pictures
 * settle from a slight zoom. Each thing plays once. Whatever is already on screen when the page loads is left
 * alone, so nothing flashes, and with reduced motion nothing is hidden or moved. Without JavaScript
 * everything simply shows.
 */
export function ScrollReveal() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return
    const fold = window.innerHeight * 0.92
    const targets = Array.from(document.querySelectorAll<HTMLElement>(`${TEXT}, ${PICTURE}`))
      .filter((el) => el.getBoundingClientRect().top > fold)
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue
        const el = e.target as HTMLElement
        // Next frame, so the hidden state has been painted and the change animates.
        requestAnimationFrame(() => { el.dataset.revealed = "1" })
        io.unobserve(el)
      }
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 })
    for (const el of targets) {
      el.dataset.reveal = el.matches(PICTURE) ? "picture" : "text"
      io.observe(el)
    }
    return () => io.disconnect()
  }, [])
  return null
}
