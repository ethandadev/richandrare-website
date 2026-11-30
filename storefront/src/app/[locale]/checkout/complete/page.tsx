import type { Locale } from "@/lib/i18n"
import { getDictionary } from "@/lib/dictionary"
import { CompleteAfterRedirect } from "@/components/complete-after-redirect"

export const dynamic = "force-dynamic"

/** Stripe sends the shopper back here after a bank check or a wallet payment. */
export default async function CompletePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  const t = await getDictionary(locale as Locale)
  return (
    <div className="wrap narrow-page">
      <CompleteAfterRedirect locale={locale} labels={{ working: t.checkout.processing_return, failed: t.checkout.errors.generic, back: t.checkout.back_to_bag }} />
    </div>
  )
}
