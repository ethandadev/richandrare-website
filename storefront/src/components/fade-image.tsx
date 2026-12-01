"use client"

import Image, { type ImageProps } from "next/image"
import { useCallback } from "react"

type Props = ImageProps & { onReady?: () => void }

/**
 * A picture that tells its parent when it has loaded (the card's hover photo waits for this).
 * The fade itself comes from the small script in lib/motion-script.ts, which runs before the
 * page's scripts wake up, so a photo never waits for them to become visible.
 */
export function FadeImage({ onReady, onLoad, ...props }: Props) {
  // A picture can finish loading before the page wakes up; its load event is then gone, so look once on mount.
  const ref = useCallback((el: HTMLImageElement | null) => {
    if (el?.complete && el.naturalWidth > 0) onReady?.()
  }, [onReady])
  return (
    <Image
      {...props}
      ref={ref}
      onLoad={(e) => {
        onReady?.()
        onLoad?.(e)
      }}
    />
  )
}
