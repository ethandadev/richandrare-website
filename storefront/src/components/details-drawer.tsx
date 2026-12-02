"use client"

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react"
import { createPortal } from "react-dom"
import { CloseIcon } from "./icons"
import { useFocusTrap } from "./use-focus-trap"

/**
 * "Read more" under the short description opens the full details in a panel from the right
 * (from the bottom on phones). Escape, the close button or a click outside closes it, and the
 * focus goes back to the link that opened it.
 */
export function DetailsDrawer({ label, title, closeLabel, children }: { label: string; title: string; closeLabel: string; children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const panel = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const close = useCallback(() => {
    setOpen(false)
    trigger.current?.focus()
  }, [])
  useFocusTrap(panel, open, close)
  useEffect(() => {
    if (!open) return
    document.documentElement.style.overflow = "hidden"
    return () => { document.documentElement.style.overflow = "" }
  }, [open])

  return (
    <>
      <button ref={trigger} type="button" className="read-more" aria-haspopup="dialog" onClick={() => setOpen(true)}>{label}</button>
      {/* Into the body: the buying column is sticky, which would trap the panel under the site header. */}
      {open && createPortal(
        <div className="drawer-scrim" onClick={(e) => e.target === e.currentTarget && close()}>
          <div ref={panel} className="details-drawer" role="dialog" aria-modal="true" aria-labelledby="details-drawer-title">
            <div className="details-drawer-head">
              <h2 id="details-drawer-title">{title}</h2>
              <button type="button" className="icon-btn" aria-label={closeLabel} onClick={close}><CloseIcon /></button>
            </div>
            <div className="details-drawer-body">{children}</div>
          </div>
        </div>,
        document.body,
      )}
    </>
  )
}
