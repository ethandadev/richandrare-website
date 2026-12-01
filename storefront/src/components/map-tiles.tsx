"use client"

import { useEffect, useRef } from "react"

type Tile = { key: string; src: string; left: number; top: number }

/**
 * The map tiles. One that fails to load is hidden rather than shown as a broken picture, and if none
 * load (the tile host is blocked in some places, mainland China among them) the whole map is left out
 * and only the direction links remain.
 */
export function MapTiles({ tiles, size, label }: { tiles: Tile[]; size: number; label: string }) {
  const box = useRef<HTMLSpanElement>(null)
  const settle = () => {
    const el = box.current
    if (!el) return
    const imgs = [...el.querySelectorAll("img")]
    const failed = imgs.filter((i) => i.dataset.failed)
    if (imgs.length && failed.length === imgs.length) el.closest("figure")?.setAttribute("data-failed", "")
  }
  const fail = (img: HTMLImageElement) => {
    img.dataset.failed = "1"
    settle()
  }
  // A tile can fail before the page is interactive, when onError is not yet listening.
  useEffect(() => {
    box.current?.querySelectorAll("img").forEach((i) => { if (i.complete && i.naturalWidth === 0) fail(i) })
  }, [])
  return (
    <span className="bmap-tiles" role="img" aria-label={label} ref={box}>
      {tiles.map((t) => (
        // eslint-disable-next-line @next/next/no-img-element -- map tiles, placed by hand
        <img key={t.key} src={t.src} alt="" width={size} height={size} loading="lazy" decoding="async" draggable={false}
          onError={(e) => fail(e.currentTarget)}
          style={{ left: `calc(50% + ${t.left}px)`, top: `calc(50% + ${t.top}px)` }} />
      ))}
    </span>
  )
}
