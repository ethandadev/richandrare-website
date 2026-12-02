import Link from "next/link"
import type { Metadata } from "next"
import type { Locale } from "@/lib/i18n"
import { getDictionary } from "@/lib/dictionary"
import { getCustomer, getWishlistIds } from "@/lib/data/customer"
import { listProducts } from "@/lib/data/catalog"
import { ProductCard } from "@/components/product-card"

export const dynamic = "force-dynamic"

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  return { title: (await getDictionary(locale as Locale)).wishlist.title, robots: { index: false } }
}

export default async function WishlistPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params
  const locale = raw as Locale
  const [t, customer] = await Promise.all([getDictionary(locale), getCustomer()])
  if (!customer) {
    return (
      <div className="wrap narrow-page">
        <h1>{t.wishlist.title}</h1>
        <p className="muted">{t.wishlist.signed_out}</p>
        <Link className="more-link" href={`/${locale}/account?next=wishlist`}>{t.account.sign_in}</Link>
      </div>
    )
  }
  const ids = await getWishlistIds()
  const products = ids.length ? await listProducts(locale, { id: ids }) : []
  return (
    <div className="wrap">
      <header className="page-head page-head--compact"><h1>{t.wishlist.title}</h1></header>
      {products.length === 0 ? (
        <div className="empty"><p className="muted">{t.wishlist.empty}</p><Link className="more-link" href={`/${locale}/jewellery`}>{t.bag.empty_action}</Link></div>
      ) : (
        <ul className="grid">{products.map((p) => <ProductCard key={p.id} product={p} locale={locale} t={t} wished />)}</ul>
      )}
    </div>
  )
}
