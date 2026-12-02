"use client"

import Image from "next/image"
import { useCallback, useEffect, useRef, useState } from "react"
import { ChevronIcon, CloseIcon } from "./icons"
import { useFocusTrap } from "./use-focus-trap"

type Labels = { zoom: string; close: string; previous: string; next: string; photo_of: string; no_photo: string }

/**
 * Every photo of the piece in one list. On wide screens the first photo is large and the rest
 * follow two across, so the buying column beside them stays in view while the photos scroll.
 * On phones the same list is a sideways strip that snaps one photo at a time, with a thin bar
 * that shows how far along you are. Any photo opens the full-screen view.
 */
export function Gallery({ images, name, labels, placeholder }: { images: string[]; name: string; labels: Labels; placeholder?: string }) {
  const [i, setI] = useState(0)
  const [seen, setSeen] = useState(0)
  const [open, setOpen] = useState(false)
  // The lightbox opens with the whole photo fitted to the screen; a click on it shows it full size, and back.
  const [full, setFull] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLUListElement>(null)
  const opener = useRef<HTMLButtonElement | null>(null)
  const n = images.length
  const go = useCallback((d: number) => { setFull(false); setI((x) => (x + d + n) % n) }, [n])
  const close = useCallback(() => {
    setOpen(false)
    opener.current?.focus()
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

  // On the phone strip, the photo in view moves the bar. Wide screens never scroll the list sideways.
  useEffect(() => {
    const el = track.current
    if (!el || n < 2) return
    let frame = 0
    const onScroll = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => setSeen(Math.round(el.scrollLeft / Math.max(1, el.clientWidth))))
    }
    el.addEventListener("scroll", onScroll, { passive: true })
    return () => { el.removeEventListener("scroll", onScroll); cancelAnimationFrame(frame) }
  }, [n])

  const alt = (k: number) => labels.photo_of.replace("{n}", String(k + 1)).replace("{total}", String(n)).replace("{name}", name)
  if (!n) return <div className="gallery"><div className="gallery-empty"><p className="plate-empty">{labels.no_photo}</p></div></div>

  return (
    <div className="gallery" data-count={n}>
      <ul ref={track} className="gallery-track">
        {images.map((src, k) => (
          <li key={src} className="gallery-item">
            <button
              type="button"
              className="gallery-photo"
              aria-label={`${labels.zoom}: ${alt(k)}`}
              onClick={(e) => { opener.current = e.currentTarget; setI(k); setFull(false); setOpen(true) }}
            >
              <Image
                src={src}
                alt={alt(k)}
                fill
                preload={k === 0}
                loading={k === 0 ? undefined : "lazy"}
                sizes={k === 0 ? "(min-width: 1000px) 58vw, 100vw" : "(min-width: 1000px) 29vw, 100vw"}
              />
            </button>
          </li>
        ))}
      </ul>
      {n > 1 && (
        <div className="gallery-progress" aria-hidden>
          <span style={{ width: `${100 / n}%`, transform: `translateX(${seen * 100}%)` }} />
        </div>
      )}
      {placeholder && <span className="placeholder-flag">{placeholder}</span>}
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
