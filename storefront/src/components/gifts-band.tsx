"use client"

import { useEffect, useRef, useState } from "react"

type Props = {
  /** Extra class for the other seasonal strips that use the same still-then-clip picture (the footer strip). */
  className?: string
  /** Words laid over the picture. They stay readable by screen readers; the picture itself is decoration. */
  children?: React.ReactNode
  /** Size of the wide still, for the page to reserve its space. */
  width?: number
  height?: number
  video: string
  videoMobile?: string
  image: string
  imageMobile?: string
}

const phone = () => window.matchMedia("(max-width: 719px)").matches
const lite = () => {
  const c = (navigator as any).connection
  return !!c && (c.saveData || /(^|-)2g$/.test(c.effectiveType ?? ""))
}

/**
 * The seasonal picture under the home "Selected pieces". The still shows first and stays for people who
 * avoid motion or save data; the clip loads after the page has loaded and fades in once it plays.
 * The picture is decoration, so it is hidden from screen readers. Its top edge is the page navy and its
 * bottom edge is paper, so it joins the sections above and below without a visible edge.
 */
export function GiftsBand({ video, videoMobile, image, imageMobile, className, children, width = 1920, height = 800 }: Props) {
  const ref = useRef<HTMLVideoElement>(null)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || lite()) return
    let cancelled = false
    const begin = () => {
      if (cancelled) return
      el.src = phone() && videoMobile ? videoMobile : video
      el.play().catch(() => {})
    }
    // Only play while it is on screen; stop when it scrolls away or the tab is hidden.
    const io = new IntersectionObserver(([e]) => {
      if (!el.src) return
      if (e.isIntersecting && !document.hidden) el.play().catch(() => {})
      else el.pause()
    }, { rootMargin: "100px" })
    const onVis = () => { if (document.hidden) el.pause() }
    const start = () => { begin(); io.observe(el) }
    if (document.readyState === "complete") start()
    else window.addEventListener("load", start, { once: true })
    document.addEventListener("visibilitychange", onVis)
    return () => { cancelled = true; io.disconnect(); window.removeEventListener("load", start); document.removeEventListener("visibilitychange", onVis) }
  }, [video, videoMobile])

  return (
    <div className={className ? `gifts-band ${className}` : "gifts-band"}>
      <div className="gifts-band-media" aria-hidden="true">
        <picture>
          {imageMobile && <source media="(max-width: 719px)" srcSet={imageMobile} />}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={image} alt="" width={width} height={height} loading="lazy" decoding="async" />
        </picture>
        <video ref={ref} className={playing ? "is-playing" : undefined} muted loop playsInline preload="none" tabIndex={-1} onPlaying={() => setPlaying(true)} />
      </div>
      {children}
    </div>
  )
}
