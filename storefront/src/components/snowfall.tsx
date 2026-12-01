"use client"

import { useEffect, useRef } from "react"

type Flake = { x: number; y: number; r: number; vy: number; sway: number; phase: number; alpha: number }

/** Three depths: far flakes are small, slow and faint; near ones are larger, softer at the edge and faster. */
const LAYERS = [
  { share: 0.55, r: [0.6, 1.3], vy: [12, 22], alpha: [0.35, 0.6], soft: 0.15 },
  { share: 0.33, r: [1.4, 2.3], vy: [24, 38], alpha: [0.55, 0.8], soft: 0.45 },
  { share: 0.12, r: [2.6, 4.2], vy: [42, 62], alpha: [0.5, 0.75], soft: 0.8 },
] as const

const rand = (a: number, b: number) => a + Math.random() * (b - a)

/**
 * Light snowfall drawn on a canvas over the home picture. Off with reduced motion,
 * paused when the picture is off screen or the tab is hidden, and capped at about
 * 30 frames a second so it stays cheap on phones. It starts once the page has
 * loaded and the browser is idle, so it never competes with the first paint.
 */
export function Snowfall() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    let stop: (() => void) | undefined
    let cancel = () => {}
    const begin = () => { stop = start() }
    const later = () => {
      if (typeof window.requestIdleCallback === "function") {
        const id = window.requestIdleCallback(begin, { timeout: 1500 })
        cancel = () => window.cancelIdleCallback(id)
      } else {
        const id = window.setTimeout(begin, 300)
        cancel = () => window.clearTimeout(id)
      }
    }
    if (document.readyState === "complete") later()
    else window.addEventListener("load", later, { once: true })
    return () => {
      window.removeEventListener("load", later)
      cancel()
      stop?.()
    }
  }, [])

  function start(): (() => void) | undefined {
    const canvas = ref.current
    const ctx = canvas?.getContext("2d")
    if (!canvas || !ctx) return
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)")
    if (motion.matches) return

    let w = 0, h = 0, dpr = 1
    let layers: Flake[][] = []
    let raf = 0, last = 0, onScreen = true, running = false
    // Moving the pointer leans the snow a little; nearer flakes lean more, which gives depth.
    let wind = 0, windTarget = 0
    const onPointer = (e: PointerEvent) => { windTarget = (e.clientX / window.innerWidth - 0.5) * 2 }

    // One soft round sprite per depth, drawn once; scaling it per flake is far cheaper than a blur filter.
    const sprites = LAYERS.map((L) => {
      const size = 64, c = document.createElement("canvas")
      c.width = c.height = size
      const g = c.getContext("2d")!
      const grad = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
      grad.addColorStop(0, "rgba(255,255,255,1)")
      grad.addColorStop(1 - L.soft * 0.9, "rgba(255,255,255,0.9)")
      grad.addColorStop(1, "rgba(255,255,255,0)")
      g.fillStyle = grad
      g.fillRect(0, 0, size, size)
      return c
    })

    const make = (i: number, anywhere: boolean): Flake => {
      const L = LAYERS[i]
      return {
        x: Math.random() * w,
        y: anywhere ? Math.random() * h : -10,
        r: rand(L.r[0], L.r[1]),
        vy: rand(L.vy[0], L.vy[1]),
        sway: rand(6, 18) * (i + 1) * 0.5,
        phase: Math.random() * Math.PI * 2,
        alpha: rand(L.alpha[0], L.alpha[1]),
      }
    }

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      w = rect.width; h = rect.height
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const total = Math.min(170, Math.round((w * h) / 9000))
      layers = LAYERS.map((L, i) => Array.from({ length: Math.round(total * L.share) }, () => make(i, true)))
    }

    const draw = (t: number) => {
      raf = requestAnimationFrame(draw)
      if (t - last < 33) return
      const dt = Math.min((t - last) / 1000, 0.1)
      last = t
      wind += (windTarget - wind) * Math.min(dt * 1.5, 1)
      ctx.clearRect(0, 0, w, h)
      layers.forEach((flakes, i) => {
        const sprite = sprites[i]
        for (const f of flakes) {
          f.y += f.vy * dt
          f.phase += dt * 0.6
          f.x += wind * (i + 1) * 6 * dt
          if (f.x < -10) f.x += w + 20
          else if (f.x > w + 10) f.x -= w + 20
          const x = f.x + Math.sin(f.phase) * f.sway
          if (f.y - f.r > h) Object.assign(f, make(i, false))
          ctx.globalAlpha = f.alpha
          const d = f.r * 2.4
          ctx.drawImage(sprite, x - d / 2, f.y - d / 2, d, d)
        }
      })
      ctx.globalAlpha = 1
    }

    const update = () => {
      const should = onScreen && !document.hidden && !motion.matches
      if (should && !running) { running = true; last = performance.now(); raf = requestAnimationFrame(draw) }
      if (!should && running) { running = false; cancelAnimationFrame(raf) }
      if (motion.matches) ctx.clearRect(0, 0, w, h)
    }

    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)
    const io = new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; update() })
    io.observe(canvas)
    document.addEventListener("visibilitychange", update)
    window.addEventListener("pointermove", onPointer, { passive: true })
    motion.addEventListener("change", update)
    update()
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect(); io.disconnect()
      document.removeEventListener("visibilitychange", update)
      window.removeEventListener("pointermove", onPointer)
      motion.removeEventListener("change", update)
    }
  }

  return <canvas ref={ref} className="snowfall" aria-hidden="true" />
}
