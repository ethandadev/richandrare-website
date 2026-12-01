import Link from "next/link"
import Image from "next/image"
import type { Locale } from "@/lib/i18n"
import type { Dictionary } from "@/lib/dictionary"
import type { Product } from "@/lib/types"
import { productState } from "@/lib/data/catalog"
import { money } from "@/lib/format"
import { WishButton } from "./wish-button"
import "./product-card.css"

type Props = { product: Product; locale: Locale; t: Dictionary; wished: boolean; eager?: boolean; sizes?: string }

export function ProductCard({ product, locale, t, wished, eager, sizes = "(min-width: 1200px) 25vw, (min-width: 720px) 33vw, 50vw" }: Props) {
  const s = productState(product)
  const img = product.thumbnail || product.images?.[0]?.url
  const alt = product.images?.[1]?.url
  return (
    <li className="card">
      <Link className="card-link" href={`/${locale}/p/${product.handle}`}>
        <div className="plate">
          {img && <Image src={img} alt={product.title} fill sizes={sizes} loading={eager ? "eager" : undefined} />}
          {alt && <Image className="alt-view" src={alt} alt="" fill sizes={sizes} />}
        </div>
        <div className="meta">
          <span className="title">{product.title}</span>
          {product.collection && <span className="sub">{product.collection.title}</span>}
          <span className="price">
            {s.onRequest ? t.product.price_on_request : money(s.price, locale, s.currency)}
            {s.sample && !s.onRequest && <span className="sample-flag">{t.product.sample_price}</span>}
          </span>
        </div>
      </Link>
      <WishButton
        productId={product.id}
        initial={wished}
        locale={locale}
        labels={{ add: t.product.wishlist_add, remove: t.product.wishlist_remove, signIn: t.product.wishlist_sign_in, signInLink: t.account.sign_in }}
      />
    </li>
  )
}
