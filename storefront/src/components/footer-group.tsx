"use client"

import { useEffect, useState, type ReactNode } from "react"
import { ChevronIcon } from "./icons"

/**
 * A footer column. On phones its links fold under the heading, so the footer is four short lines
 * instead of a long list; a tap opens one. From 600px wide every column is open and the heading is plain text.
 */
export function FooterGroup({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const [wide, setWide] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 600px)")
    const on = () => setWide(mq.matches)
    on()
    mq.addEventListener("change", on)
    return () => mq.removeEventListener("change", on)
  }, [])
  return (
    <div className="footer-group" data-open={open || undefined}>
      <h2>
        <button
          type="button"
          className="footer-toggle"
          aria-expanded={wide ? undefined : open}
          aria-controls={id}
          tabIndex={wide ? -1 : undefined}
          onClick={() => { if (!wide) setOpen((o) => !o) }}
        >
          <span>{title}</span>
          <ChevronIcon />
        </button>
      </h2>
      <div id={id} className="footer-group-body">{children}</div>
    </div>
  )
}
