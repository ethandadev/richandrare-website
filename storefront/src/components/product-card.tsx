import Link from "next/link"
import type { Locale } from "@/lib/i18n"
import type { Dictionary } from "@/lib/dictionary"
import type { Product } from "@/lib/types"
import { productState } from "@/lib/data/catalog"
import { fill, money } from "@/lib/format"
import { WishButton } from "./wish-button"
import { CardPlate } from "./card-plate"
import "./product-card.css"

type Props = { product: Product; locale: Locale; t: Dictionary; wished: boolean; eager?: boolean; sizes?: string }

export function ProductCard({ product, locale, t, wished, eager, sizes = "(min-width: 1000px) 25vw, 50vw" }: Props) {
  const s = productState(product)
  const img = product.thumbnail || product.images?.[0]?.url
  // The second photo (another angle, or worn) is the hover view.
  const second = product.images?.map((i) => i.url).find((u) => u && u !== img)
  return (
    <li className="card">
      <Link className="card-link" href={`/${locale}/p/${product.handle}`}>
        <CardPlate src={img ?? undefined} second={second} title={product.title} sizes={sizes} eager={eager} noPhoto={t.product.photo_to_follow} />
        <div className="meta">
          <span className="title">{product.title}</span>
          {/* The item number tells apart pieces that share a name. The line is always there so prices line up across a row. */}
          {product.piece?.item_number
            ? <span className="sub tabular">{fill(t.product.item_number, { number: product.piece.item_number })}</span>
            : product.collection ? <span className="sub">{product.collection.title}</span> : <span className="sub" aria-hidden>{"\u00a0"}</span>}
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
        labels={{ add: t.product.wishlist_add, remove: t.product.wishlist_remove, signIn: t.product.wishlist_sign_in, signInLink: t.account.sign_in, error: t.product.wishlist_error }}
      />
    </li>
  )
}
