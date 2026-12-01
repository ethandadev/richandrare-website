import { notFound } from "next/navigation"
import type { Metadata } from "next"
import Home, { type HomeVariant } from "../../page"

/** Owner-only comparison of home page colour options. Not linked anywhere and kept out of search. */
export const metadata: Metadata = { robots: { index: false, follow: false } }

export default async function HomePreview({ params }: { params: Promise<{ locale: string; variant: string }> }) {
  const { locale, variant } = await params
  if (!["a", "b", "c"].includes(variant)) notFound()
  return <Home params={Promise.resolve({ locale })} variant={variant as HomeVariant} />
}
