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
  href: string
  label: string
  tone: "light" | "dark"
}

type Props = { slides: RotatorSlide[]; labels: { group: string; goTo: string; pause: string; play: string }; interval?: number }

/**
 * A full-screen set of collection pictures that change on their own every few seconds.
 * It stops when the pointer or keyboard focus is inside it, when the tab is hidden, and for
 * people who ask for reduced motion (they start paused and use the dots). The first picture is
 * in the page from the start, so the largest paint does not wait for script.
 */
export function HeroRotator({ slides, labels, interval = 6500 }: Props) {
  const [i, setI] = useState(0)
  const [paused, setPaused] = useState(false)
  const [userPaused, setUserPaused] = useState(false)
  const reduce = useRef(false)
  const root = useRef<HTMLElement>(null)

  useEffect(() => {
    reduce.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (reduce.current) setUserPaused(true)
  }, [])

  const running = !paused && !userPaused
  useEffect(() => {
    if (!running) return
    const t = setInterval(() => { if (!document.hidden) setI((n) => (n + 1) % slides.length) }, interval)
    return () => clearInterval(t)
  }, [running, slides.length, interval])

  const go = useCallback((n: number) => setI(n), [])
  const s = slides[i]

  return (
    <section
      ref={root}
      className="hero hero-rotator"
      data-tone={s.tone}
      aria-roledescription="carousel"
      aria-label={labels.group}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(e) => { if (!root.current?.contains(e.relatedTarget as Node | null)) setPaused(false) }}
    >
      {slides.map((x, n) => (
        <div key={x.id} className="rot-slide" data-active={n === i} aria-hidden={n !== i} role="group" aria-roledescription="slide">
          <picture>
            {x.mobileSrcSet && <source media="(orientation: portrait)" srcSet={x.mobileSrcSet} sizes="100vw" />}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={x.src} srcSet={x.srcSet} sizes="100vw" alt={n === i ? x.alt : ""} loading={n === 0 ? "eager" : "lazy"} fetchPriority={n === 0 ? "high" : "auto"} />
          </picture>
          <div className="hero-copy" data-tone={x.tone}>
            <h1 className="rot-title">{x.title}</h1>
            <Link className="hero-link" href={x.href} tabIndex={n === i ? 0 : -1}>{x.label}</Link>
          </div>
        </div>
      ))}
      <div className="rot-dots" data-tone={s.tone}>
        {slides.map((x, n) => (
          <button key={x.id} type="button" className="rot-dot" aria-label={`${labels.goTo} ${x.title}`} aria-current={n === i} onClick={() => go(n)} />
        ))}
        <button type="button" className="rot-pause" aria-pressed={userPaused} aria-label={userPaused ? labels.play : labels.pause} onClick={() => setUserPaused((v) => !v)}>
          {userPaused ? "▶" : "❚❚"}
        </button>
      </div>
    </section>
  )
}
