"use client"

import Link from "next/link"
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react"
import { usePresence } from "./use-presence"

type Toast = { id: number; text: string; link?: { href: string; label: string }; action?: { label: string; run: () => void } }
const Ctx = createContext<(t: Omit<Toast, "id">) => void>(() => {})

export const useToast = () => useContext(Ctx)

const LIFETIME = 5000

/** One message at a time. The timer pauses on hover, on keyboard focus and while the tab is hidden. */
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toast, setToast] = useState<Toast | null>(null)
  const remaining = useRef(LIFETIME)
  const started = useRef(0)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const paused = useRef(false)

  const stop = () => {
    if (timer.current) clearTimeout(timer.current)
    timer.current = null
  }
  const run = useCallback(() => {
    stop()
    started.current = Date.now()
    timer.current = setTimeout(() => setToast(null), remaining.current)
  }, [])
  const pause = useCallback(() => {
    if (paused.current || !timer.current) return
    paused.current = true
    remaining.current -= Date.now() - started.current
    stop()
  }, [])
  const resume = useCallback(() => {
    if (!paused.current) return
    paused.current = false
    run()
  }, [run])

  const show = useCallback((t: Omit<Toast, "id">) => {
    remaining.current = LIFETIME
    paused.current = false
    setToast({ ...t, id: Date.now() })
  }, [])

  useEffect(() => {
    if (!toast) return
    run()
    const onVis = () => (document.hidden ? pause() : resume())
    document.addEventListener("visibilitychange", onVis)
    return () => {
      stop()
      document.removeEventListener("visibilitychange", onVis)
    }
  }, [toast, run, pause, resume])

  // The last message stays on screen while it slides away.
  const [shown, setShown] = useState<Toast | null>(toast)
  if (toast && toast !== shown) setShown(toast)
  const state = usePresence(!!toast, 180)

  return (
    <Ctx.Provider value={show}>
      {children}
      <div aria-live="polite" role="status">
        {state && shown && (
          <div className="toast" key={shown.id} data-state={state} inert={state === "closing"} onMouseEnter={pause} onMouseLeave={resume} onFocus={pause} onBlur={resume}>
            <span>{shown.text}</span>
            {shown.link && <Link href={shown.link.href}>{shown.link.label}</Link>}
            {shown.action && (
              <button type="button" className="toast-action" onClick={() => { const a = shown.action!; setToast(null); a.run() }}>{shown.action.label}</button>
            )}
          </div>
        )}
      </div>
    </Ctx.Provider>
  )
}
