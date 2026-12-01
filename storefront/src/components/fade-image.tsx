"use client"

import Image, { type ImageProps } from "next/image"
import { useCallback, useState } from "react"
import "./fade-image.css"

type Props = ImageProps & { onReady?: () => void }

/** A picture that fades in once it has loaded instead of popping in. Its box is sized by the parent, so nothing moves. */
export function FadeImage({ onReady, onLoad, className, ...props }: Props) {
  const [loaded, setLoaded] = useState(false)
  const done = useCallback(() => {
    setLoaded(true)
    onReady?.()
  }, [onReady])
  // A picture can finish loading before the page wakes up; its load event is then gone, so look once on mount.
  const ref = useCallback((el: HTMLImageElement | null) => {
    if (el?.complete && el.naturalWidth > 0) done()
  }, [done])
  return (
    <Image
      {...props}
      ref={ref}
      className={className ? `fade-img ${className}` : "fade-img"}
      data-loaded={loaded ? "" : undefined}
      onLoad={(e) => {
        done()
        onLoad?.(e)
      }}
    />
  )
}
