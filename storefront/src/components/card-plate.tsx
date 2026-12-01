"use client"

import { useCallback, useEffect, useState } from "react"
import { FadeImage } from "./fade-image"

type Props = { src?: string; second?: string; title: string; sizes: string; eager?: boolean; noPhoto?: string }

const CAN_HOVER = "(hover: hover) and (pointer: fine)"

/**
 * The product picture on its plate. On devices with a mouse the second photo is
 * fetched lazily and crossfades in on hover; phones and tablets never download it.
 */
export function CardPlate({ src, second, title, sizes, eager, noPhoto }: Props) {
  const [hover, setHover] = useState(false)
  const [ready, setReady] = useState(false)
  const onReady = useCallback(() => setReady(true), [])

  useEffect(() => {
    if (!second) return
    const mq = window.matchMedia(CAN_HOVER)
    const update = () => setHover(mq.matches)
    update()
    mq.addEventListener("change", update)
    return () => mq.removeEventListener("change", update)
  }, [second])

  return (
    <div className="plate" data-alt={ready ? "ready" : undefined}>
      {src ? <FadeImage className="main-view" src={src} alt={title} fill sizes={sizes} loading={eager ? "eager" : undefined} />
        : <span className="plate-empty small">{noPhoto}</span>}
      {second && hover && <FadeImage className="alt-view" src={second} alt="" fill sizes={sizes} loading="lazy" onReady={onReady} />}
    </div>
  )
}
