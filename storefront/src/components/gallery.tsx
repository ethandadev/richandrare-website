"use client"

import Image from "next/image"
import { useCallback, useEffect, useRef, useState } from "react"
import { ChevronIcon, CloseIcon } from "./icons"
import { useFocusTrap } from "./use-focus-trap"

type Labels = { zoom: string; close: string; previous: string; next: string; photo_of: string; no_photo: string }

export function Gallery({ images, name, labels, placeholder }: { images: string[]; name: string; labels: Labels; placeholder?: string }) {
  const [i, setI] = useState(0)
  const [open, setOpen] = useState(false)
  // The lightbox opens with the whole photo fitted to the screen; a click on it shows it full size, and back.
  const [full, setFull] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const zoomBtn = useRef<HTMLButtonElement>(null)
  const touch = useRef<{ x: number; y: number } | null>(null)
  const swiped = useRef(false)
  const n = images.length
  const go = useCallback((d: number) => { setFull(false); setI((x) => (x + d + n) % n) }, [n])
  const close = useCallback(() => {
    setOpen(false)
    zoomBtn.current?.focus()
  }, [])
  useFocusTrap(box, open, close)
  useEffect(() => {
    if (!open) return
    document.documentElement.style.overflow = "hidden"
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") go(1)
      if (e.key === "ArrowLeft") go(-1)
    }
    document.addEventListener("keydown", onKey)
    return () => {
      document.documentElement.style.overflow = ""
      document.removeEventListener("keydown", onKey)
    }
  }, [open, go])

  // A sideways swipe of more than 40px on the photo moves to the next or previous one.
  const onTouchStart = (e: React.TouchEvent) => {
    const p = e.touches[0]
    touch.current = e.touches.length === 1 ? { x: p.clientX, y: p.clientY } : null
    swiped.current = false
  }
  const onTouchEnd = (e: React.TouchEvent) => {
    const start = touch.current
    touch.current = null
    if (!start || n < 2) return
    const p = e.changedTouches[0]
    const dx = p.clientX - start.x
    const dy = p.clientY - start.y
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
      swiped.current = true
      go(dx < 0 ? 1 : -1)
    }
  }

  const alt = (k: number) => labels.photo_of.replace("{n}", String(k + 1)).replace("{total}", String(n)).replace("{name}", name)
  if (!n) return <div className="gallery"><div className="gallery-main"><p className="plate-empty">{labels.no_photo}</p></div></div>

  return (
    <div className="gallery">
      <div className="gallery-main" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
        <Image src={images[i]} alt={alt(i)} fill preload sizes="(min-width: 1000px) 55vw, 100vw" />
        <button ref={zoomBtn} type="button" className="zoom" aria-label={labels.zoom} onClick={() => {
          if (swiped.current) swiped.current = false
          else { setFull(false); setOpen(true) }
        }} />
        {n > 1 && (
          <>
            <button type="button" className="icon-btn gallery-prev" aria-label={labels.previous} onClick={() => go(-1)}><ChevronIcon dir="left" /></button>
            <button type="button" className="icon-btn gallery-next" aria-label={labels.next} onClick={() => go(1)}><ChevronIcon dir="right" /></button>
            <span className="gallery-count tabular" aria-hidden>{i + 1} / {n}</span>
          </>
        )}
        {placeholder && <span className="placeholder-flag">{placeholder}</span>}
      </div>
      {n > 1 && (
        <ul className="thumbs">
          {images.map((src, k) => (
            <li key={src}>
              <button type="button" aria-current={k === i ? "true" : undefined} aria-label={alt(k)} onClick={() => setI(k)}>
                <Image src={src} alt="" fill sizes="120px" />
              </button>
            </li>
          ))}
        </ul>
      )}
      {open && (
        <div ref={box} className="lightbox" role="dialog" aria-modal="true" aria-label={name}>
          <div className="lightbox-bar">
            <span className="tabular">{i + 1} / {n}</span>
            <div className="lightbox-actions">
              {n > 1 && <button type="button" className="icon-btn" aria-label={labels.previous} onClick={() => go(-1)}><ChevronIcon dir="left" /></button>}
              {n > 1 && <button type="button" className="icon-btn" aria-label={labels.next} onClick={() => go(1)}><ChevronIcon dir="right" /></button>}
              <button type="button" className="icon-btn" aria-label={labels.close} onClick={close}><CloseIcon /></button>
            </div>
          </div>
          <div className="lightbox-img" data-fit={full ? undefined : ""} onClick={(e) => e.target === e.currentTarget && close()}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={images[i]} alt={alt(i)} width={1500} height={1500}
              onClick={(e) => {
                const area = e.currentTarget.parentElement!
                const r = e.currentTarget.getBoundingClientRect()
                // Where on the photo was clicked, so the full-size view opens on that spot.
                const fx = (e.clientX - r.left) / r.width
                const fy = (e.clientY - r.top) / r.height
                setFull((f) => !f)
                if (!full) requestAnimationFrame(() => {
                  const img = area.querySelector("img")!
                  area.scrollTo({ left: img.offsetWidth * fx - area.clientWidth / 2, top: img.offsetHeight * fy - area.clientHeight / 2 })
                })
              }}
            />
          </div>
        </div>
      )}
    </div>
  )
}
