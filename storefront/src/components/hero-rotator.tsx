"use client"

import Link from "next/link"
import { useCallback, useEffect, useRef, useState } from "react"

export type RotatorSlide = {
  id: string
  src: string
  srcSet?: string
  mobileSrcSet?: string
  alt: string
  title: string
  href: string | null
  label: string
  tone: "light" | "dark"
  /** Looping clip. The picture stays under it as poster and as the still for people who avoid motion. */
  video?: { src: string; mobileSrc?: string }
}

type Props = {
  slides: RotatorSlide[]
  labels: { group: string; goTo: string; pause: string; play: string }
  /** Seconds a slide stays when it is a picture. A video slide stays for one full play of the clip, at least this long. */
  interval?: number
  children?: React.ReactNode
}

const wantsLessMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches
/** Upright and near-square windows (any width) get the upright clip; every wider window gets the wide one. The picture sources and the CSS use the same line. */
const UPRIGHT = "(max-aspect-ratio: 11/10)"
/** Phone-shaped screens get the upright clip (it is 4:5, so it only fits a narrow or upright box). */
const wantsUprightClip = () => window.matchMedia(UPRIGHT).matches
/** A slow or metered link. A wide screen on one keeps the still picture rather than loading a clip that does not fit it. */
const slowLink = () => {
  const c = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string; downlink?: number } }).connection
  return !!c?.saveData || (!!c?.effectiveType && /^(slow-2g|2g|3g)$/.test(c.effectiveType)) || (c?.downlink !== undefined && c.downlink < 2)
}
const saveData = () => !!(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData

/**
 * The home picture: one slide or several, each a photograph or a looping clip.
 * - The first picture is in the page from the start, so the largest paint never waits for script or video.
 * - Clips load after the page has finished loading, and not at all with reduced motion or data saving on.
 * - Only the slide on screen plays. Several slides change on their own, and stop while the pointer or
 *   keyboard focus is inside, while the tab is hidden, and after the pause button. A clip itself keeps
 *   playing whatever the pointer or focus does; only the pause button (or reduced motion) stops it.
 */
export function HeroRotator({ slides, labels, interval = 6, children }: Props) {
  const [i, setI] = useState(0)
  const [hold, setHold] = useState(false)
  const [userPaused, setUserPaused] = useState(false)
  const [motion, setMotion] = useState(false)
  const [lite, setLite] = useState(false)
  const [playing, setPlaying] = useState<Record<string, boolean>>({})
  const root = useRef<HTMLElement>(null)
  const videos = useRef<Record<string, HTMLVideoElement | null>>({})
  const many = slides.length > 1

  useEffect(() => {
    if (wantsLessMotion()) { setUserPaused(true); return }
    if (saveData()) return
    const arm = () => { const upright = wantsUprightClip(); setLite(upright); setMotion(upright || !slowLink()) }
    const shape = window.matchMedia(UPRIGHT)
    shape.addEventListener("change", arm)
    if (document.readyState === "complete") arm()
    else window.addEventListener("load", arm, { once: true })
    return () => { window.removeEventListener("load", arm); shape.removeEventListener("change", arm) }
  }, [])

  const running = !hold && !userPaused
  const current = slides[i]

  // Slides change on a timer. A clip keeps its slide for at least one full play.
  useEffect(() => {
    if (!many || !running) return
    const el = videos.current[current.id]
    const clip = current.video && motion && el && isFinite(el.duration) ? el.duration : 0
    const t = setTimeout(() => { if (!document.hidden) setI((n) => (n + 1) % slides.length) }, Math.max(interval, clip) * 1000)
    return () => clearTimeout(t)
  }, [many, running, i, motion, playing, slides.length, interval, current])

  // Play the clip of the slide on screen, from its start; hold the others. Only the pause button stops it:
  // the pointer or focus being elsewhere, or the hero being scrolled out of view, does not.
  useEffect(() => {
    const play = () => {
      slides.forEach((s, n) => {
        const el = videos.current[s.id]
        if (!el) return
        if (n === i && !userPaused) {
          if (el.paused) el.play().catch(() => {})
        } else {
          el.pause()
          if (n !== i) el.currentTime = 0
        }
      })
    }
    play()
    // The clip's own events try again too: the first play() can come before the file is ready or be refused,
    // and nothing else would start it until the pointer happened to leave and re-enter the picture.
    const els = slides.map((x) => videos.current[x.id]).filter((el): el is HTMLVideoElement => !!el)
    els.forEach((el) => { el.addEventListener("loadeddata", play); el.addEventListener("canplay", play); el.addEventListener("pause", play) })
    // A browser that refused to start the clip (low power mode, tab opened in the background) gets another try.
    const retry = () => { if (!document.hidden) play() }
    document.addEventListener("visibilitychange", retry)
    window.addEventListener("pointerdown", retry, { once: true })
    window.addEventListener("scroll", retry, { once: true, passive: true })
    return () => {
      els.forEach((el) => { el.removeEventListener("loadeddata", play); el.removeEventListener("canplay", play); el.removeEventListener("pause", play) })
      document.removeEventListener("visibilitychange", retry)
      window.removeEventListener("pointerdown", retry)
      window.removeEventListener("scroll", retry)
    }
  }, [i, userPaused, motion, lite, slides, playing])

  const go = useCallback((n: number) => setI(n), [])
  const anyVideo = slides.some((s) => s.video)
  const showControls = many || (anyVideo && motion)

  return (
    <section
      ref={root}
      className={`hero hero-rotator${many ? " is-many" : ""}`}
      data-tone={current.tone}
      aria-roledescription={many ? "carousel" : undefined}
      aria-label={labels.group}
      onMouseEnter={() => setHold(true)}
      onMouseLeave={() => setHold(false)}
      onFocus={() => setHold(true)}
      onBlur={(e) => { if (!root.current?.contains(e.relatedTarget as Node | null)) setHold(false) }}
    >
      {slides.map((x, n) => (
        <div key={x.id} className="rot-slide" data-active={n === i} aria-hidden={many && n !== i ? true : undefined} role={many ? "group" : undefined} aria-roledescription={many ? "slide" : undefined}>
          <picture>
            {x.mobileSrcSet && <source media="(max-aspect-ratio: 11/10)" srcSet={x.mobileSrcSet} sizes="100vw" />}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={x.src} srcSet={x.srcSet} sizes="100vw" alt={n === i || !many ? x.alt : ""} loading={n === 0 ? "eager" : "lazy"} fetchPriority={n === 0 ? "high" : "auto"} />
          </picture>
          {x.video && motion && (
            <video
              ref={(el) => { videos.current[x.id] = el }}
              key={lite ? "lite" : "full"}
              className="rot-video"
              data-on={!!playing[x.id]}
              autoPlay={n === i && !userPaused}
              muted
              loop
              playsInline
              preload={n === 0 ? "auto" : "metadata"}
              aria-hidden="true"
              tabIndex={-1}
              onPlaying={() => setPlaying((p) => (p[x.id] ? p : { ...p, [x.id]: true }))}
              onLoadedMetadata={() => setPlaying((p) => ({ ...p }))}
            >
              <source src={lite && x.video.mobileSrc ? x.video.mobileSrc : x.video.src} />
            </video>
          )}
          <div className="hero-copy" data-tone={x.tone}>
            {n === i ? <h1 className="rot-title">{x.title}</h1> : <div className="rot-title" aria-hidden="true">{x.title}</div>}
            {x.href && <Link className="hero-link" href={x.href} tabIndex={n === i ? 0 : -1}>{x.label}</Link>}
          </div>
        </div>
      ))}
      {children}
      {showControls && (
        <div className="rot-dots" data-tone={current.tone}>
          {many && slides.map((x, n) => (
            <button key={x.id} type="button" className="rot-dot" aria-label={`${labels.goTo} ${x.title}`} aria-current={n === i} onClick={() => go(n)} />
          ))}
          <button type="button" className="rot-pause" aria-pressed={userPaused} aria-label={userPaused ? labels.play : labels.pause} onClick={() => setUserPaused((v) => !v)}>
            <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true" fill="currentColor">
              {userPaused ? <path d="M3 1.5v9l7.5-4.5z" /> : <><rect x="2.5" y="1.5" width="2.5" height="9" /><rect x="7" y="1.5" width="2.5" height="9" /></>}
            </svg>
          </button>
        </div>
      )}
    </section>
  )
}
