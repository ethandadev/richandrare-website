"use client"

import { useEffect, useId, useRef, useState } from "react"
import { ChevronIcon } from "./icons"

type Props = {
  children: React.ReactNode
  className?: string
  labels: { previous: string; next: string }
  /** id of the section title: each arrow is then named with it ("Next Selected pieces"), so three rows on a page tell apart. */
  labelledBy?: string
}

/**
 * A horizontal row that scrolls by one screen of items.
 * The arrows come before the row in the page, so the keyboard reaches them first.
 * At either end an arrow is switched off (aria-disabled) and fades out, but it stays in the page:
 * a focused arrow that vanished would drop keyboard focus to the top of the page. Both are removed only when nothing overflows.
 */
export function Carousel({ children, className = "", labels, labelledBy }: Props) {
  const ref = useRef<HTMLUListElement>(null)
  const id = useId()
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
    if (!el || (dir === 1 ? edge.end : edge.start)) return
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    el.scrollBy({ left: dir * el.clientWidth * 0.9, behavior: reduce ? "auto" : "smooth" })
  }

  const fits = edge.start && edge.end
  const arrow = (dir: 1 | -1) => {
    const key = dir === 1 ? "next" : "prev"
    const off = dir === 1 ? edge.end : edge.start
    const btnId = `${id}-${key}`
    return (
      <button
        type="button"
        id={btnId}
        className={`carousel-btn carousel-btn--${key}`}
        aria-label={dir === 1 ? labels.next : labels.previous}
        aria-labelledby={labelledBy ? `${btnId} ${labelledBy}` : undefined}
        aria-disabled={off || undefined}
        hidden={fits}
        onClick={() => go(dir)}
      >
        <ChevronIcon dir={dir === 1 ? "right" : "left"} />
      </button>
    )
  }

  return (
    <div className="carousel" data-start={edge.start || undefined} data-end={edge.end || undefined}>
      {arrow(-1)}
      {arrow(1)}
      <ul ref={ref} className={`carousel-track ${className}`}>{children}</ul>
    </div>
  )
}
