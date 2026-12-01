"use client"

import { useRef, useState, useTransition } from "react"
import { toggleWishlist } from "@/lib/actions/account"
import { HeartIcon } from "./icons"
import { useToast } from "./toast"

type Labels = { add: string; remove: string; signIn: string; signInLink: string; error: string }

export function WishButton({ productId, initial, labels, locale, className = "icon-btn wish" }: { productId: string; initial: boolean; labels: Labels; locale: string; className?: string }) {
  const [on, setOn] = useState(initial)
  const [pending, start] = useTransition()
  const busy = useRef(false)
  const toast = useToast()
  return (
    <button
      type="button"
      className={className}
      aria-pressed={on}
      aria-label={on ? labels.remove : labels.add}
      aria-disabled={pending || undefined}
      onClick={() => {
        if (busy.current) return
        busy.current = true
        const next = !on
        setOn(next)
        start(async () => {
          // A dropped connection throws; catch it here so the page stays and the heart goes back.
          const res = await toggleWishlist(productId, next).catch(() => null)
          busy.current = false
          if (!res?.ok) {
            setOn(!next)
            if (res && !res.signedIn) toast({ text: labels.signIn, link: { href: `/${locale}/account?next=wishlist`, label: labels.signInLink } })
            else toast({ text: labels.error })
          }
        })
      }}
    >
      <HeartIcon filled={on} />
    </button>
  )
}
