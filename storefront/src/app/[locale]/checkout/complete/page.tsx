import Link from "next/link"
import { redirect } from "next/navigation"
import type { Locale } from "@/lib/i18n"
import { getDictionary } from "@/lib/dictionary"
import { getCartId, getLastOrderId } from "@/lib/data/session"
import { CompleteAfterRedirect } from "@/components/complete-after-redirect"

export const dynamic = "force-dynamic"

/** Stripe sends the shopper back here after a bank check or a wallet payment. */
export default async function CompletePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  const t = await getDictionary(locale as Locale)
  // Opened again after the order went through (Back or refresh): show that order, not a payment error.
  if (!(await getCartId())) {
    const orderId = await getLastOrderId()
    if (orderId) redirect(`/${locale}/order/${orderId}`)
    return (
      <div className="wrap narrow-page">
        <p>{t.bag.empty}</p>
        <Link className="link-btn" href={`/${locale}/jewellery`}>{t.order.continue}</Link>
      </div>
    )
  }
  return (
    <div className="wrap narrow-page">
      <CompleteAfterRedirect
        locale={locale}
        labels={{ working: t.checkout.processing_return, failed: t.checkout.errors.generic, back: t.checkout.back_to_bag, empty: t.bag.empty }}
      />
    </div>
  )
}
