"use client"

import { useEffect, useRef, useState } from "react"
import { ChevronIcon } from "./icons"

/** A horizontal row that scrolls by one screen of items. Arrows hide at either end and when nothing overflows. */
export function Carousel({ children, className = "", labels }: { children: React.ReactNode; className?: string; labels: { previous: string; next: string } }) {
  const ref = useRef<HTMLUListElement>(null)
  const [edge, setEdge] = useState({ start: true, end: true })

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const update = () => setEdge({ start: el.scrollLeft <= 2, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 2 })
    update()
    el.addEventListener("scroll", update, { passive: true })
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => { el.removeEventListener("scroll", update); ro.disconnect() }
  }, [])

  const go = (dir: 1 | -1) => {
    const el = ref.current
    if (!el) return
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    el.scrollBy({ left: dir * el.clientWidth * 0.9, behavior: reduce ? "auto" : "smooth" })
  }

  return (
    <div className="carousel" data-start={edge.start || undefined} data-end={edge.end || undefined}>
      <ul ref={ref} className={`carousel-track ${className}`}>{children}</ul>
      <button type="button" className="carousel-btn carousel-btn--prev" aria-label={labels.previous} onClick={() => go(-1)} hidden={edge.start}>
        <ChevronIcon dir="left" />
      </button>
      <button type="button" className="carousel-btn carousel-btn--next" aria-label={labels.next} onClick={() => go(1)} hidden={edge.end}>
        <ChevronIcon dir="right" />
      </button>
    </div>
  )
}
