"use client"

import Image from "next/image"
import { useCallback, useEffect, useRef, useState } from "react"
import { ChevronIcon, CloseIcon } from "./icons"
import { useFocusTrap } from "./use-focus-trap"

type Labels = { zoom: string; close: string; previous: string; next: string; photo_of: string }

export function Gallery({ images, name, labels, placeholder }: { images: string[]; name: string; labels: Labels; placeholder?: string }) {
  const [i, setI] = useState(0)
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const zoomBtn = useRef<HTMLButtonElement>(null)
  const n = images.length
  const go = useCallback((d: number) => setI((x) => (x + d + n) % n), [n])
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

  const alt = (k: number) => labels.photo_of.replace("{n}", String(k + 1)).replace("{total}", String(n)).replace("{name}", name)
  if (!n) return <div className="gallery"><div className="gallery-main" /></div>

  return (
    <div className="gallery">
      <div className="gallery-main">
        <Image src={images[i]} alt={alt(i)} fill priority sizes="(min-width: 1000px) 55vw, 100vw" />
        <button ref={zoomBtn} type="button" className="zoom" aria-label={labels.zoom} onClick={() => setOpen(true)} />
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
          <div className="lightbox-img" onClick={(e) => e.target === e.currentTarget && close()}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={images[i]} alt={alt(i)} width={1500} height={1500} />
          </div>
        </div>
      )}
    </div>
  )
}
