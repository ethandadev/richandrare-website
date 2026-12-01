"use client"

import { useEffect, useState } from "react"

export type PresenceState = "open" | "closing"

const reducedMotion = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches

/**
 * Keeps a panel in the page for `exitMs` after it closes, so it can play its closing animation.
 * Returns null when the panel should not be rendered at all. With reduced motion it closes at once.
 */
export function usePresence(open: boolean, exitMs: number): PresenceState | null {
  const [present, setPresent] = useState(open)
  if (open && !present) setPresent(true)

  useEffect(() => {
    if (open || !present) return
    const t = setTimeout(() => setPresent(false), reducedMotion() ? 0 : exitMs)
    return () => clearTimeout(t)
  }, [open, present, exitMs])

  if (open) return "open"
  return present && !reducedMotion() ? "closing" : null
}
