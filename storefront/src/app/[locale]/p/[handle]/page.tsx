import Link from "next/link"
import { notFound } from "next/navigation"
import type { Metadata } from "next"
import type { Locale } from "@/lib/i18n"
import { getDictionary } from "@/lib/dictionary"
import { HIDDEN_FROM_NAV, getProduct, listProducts, productState } from "@/lib/data/catalog"
import { getSettings } from "@/lib/data/content"
import { getWishlistIds } from "@/lib/data/customer"
import { fill, money } from "@/lib/format"
import { Gallery } from "@/components/gallery"
import { AddToBag } from "@/components/add-to-bag"
import { WishButton } from "@/components/wish-button"
import { ProductCard } from "@/components/product-card"
import { pageMeta } from "@/lib/seo"

type Params = { params: Promise<{ locale: string; handle: string }> }

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale, handle } = await params
  const p = await getProduct(handle, locale as Locale)
  if (!p) return {}
  const img = p.thumbnail || p.images?.[0]?.url
  // A piece without photographs shares the house picture, still under its own name.
  // Many pieces share a name ("Collector ring"), so the tab title carries the item number too.
  const ref = p.piece?.item_number ? fill((await getDictionary(locale as Locale)).product.item_number, { number: p.piece.item_number }) : ""
  const cjk = /^(zh|ja)/.test(locale)
  return pageMeta(locale as Locale, `/p/${handle}`, {
    title: ref ? (cjk ? `${p.title}（${ref}）` : `${p.title} (${ref})`) : p.title,
    description: p.description?.slice(0, 160),
    images: img ? [{ url: img, width: 1200, height: 1200, alt: p.title }] : undefined,
  })
}

export default async function ProductPage({ params }: Params) {
  const { locale: raw, handle } = await params
  const locale = raw as Locale
  const [t, product, settings, wish] = await Promise.all([getDictionary(locale), getProduct(handle, locale), getSettings(locale), getWishlistIds()])
  if (!product) notFound()
  const s = productState(product)
  const piece = product.piece
  const images = product.images?.map((i) => i.url) ?? (product.thumbnail ? [product.thumbnail] : [])
  // The kind of piece (Rings, Earrings...) for the breadcrumb, never a category kept out of the menu.
  const category = product.categories?.find((c) => !HIDDEN_FROM_NAV.has(c.handle))
  const href = (p: string) => `/${locale}${p}`
  const related = product.collection
    ? (await listProducts(locale, { collection_id: product.collection.id })).filter((p) => p.id !== product.id).slice(0, 4)
    : []
  const wished = new Set(wish)
  const lead = s.leadMin === s.leadMax ? fill(t.product.lead_time_same, { min: s.leadMin }) : fill(t.product.lead_time, { min: s.leadMin, max: s.leadMax })
  const variants = product.variants.map((v) => ({
    id: v.id,
    label: v.options?.map((o) => o.value).join(" / ") || v.title,
  }))
  const specs = [
    [t.product.metal, piece?.metal],
    [t.product.stones, piece?.stones],
    [t.product.dimensions, piece?.dimensions],
    [t.product.gold_weight, piece?.gold_weight_g ? fill(t.product.grams, { value: piece.gold_weight_g }) : null],
  ].filter(([, v]) => v) as [string, string][]
  const enquire = href(`/client-service?piece=${encodeURIComponent(product.handle)}#appointment`)

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    image: images.slice(0, 4),
    sku: piece?.item_number ?? undefined,
    brand: { "@type": "Brand", name: "Rich & Rare" },
    ...(s.onRequest || s.sample ? {} : { offers: { "@type": "Offer", priceCurrency: s.currency.toUpperCase(), price: s.price, availability: "https://schema.org/InStock" } }),
  }

  return (
    <>
      <div className="wrap pdp">
        <Gallery
          images={images}
          name={product.title}
          labels={{ zoom: t.product.zoom, close: t.product.close, previous: t.product.previous, next: t.product.next, photo_of: t.product.photo_of, no_photo: t.product.photo_to_follow }}
          placeholder={piece?.photos_are_placeholders ? t.product.photos_placeholder : undefined}
        />
        <div className="buy">
          <nav className="crumbs" aria-label="Breadcrumb">
            {product.collection && <Link href={href(`/collections/${product.collection.handle}`)}>{product.collection.title}</Link>}
            {product.collection && category && <span aria-hidden> / </span>}
            {category && <Link href={href(`/c/${category.handle}`)}>{category.name}</Link>}
          </nav>
          <div className="buy-title">
            <h1>{product.title}</h1>
            <WishButton
              productId={product.id}
              initial={wished.has(product.id)}
              locale={locale}
              className="icon-btn wish-inline"
              labels={{ add: t.product.wishlist_add, remove: t.product.wishlist_remove, signIn: t.product.wishlist_sign_in, signInLink: t.account.sign_in, error: t.product.wishlist_error }}
            />
          </div>
          {piece?.item_number && <p className="ref tabular">{fill(t.product.item_number, { number: piece.item_number })}</p>}
          <p className="price-line">
            <span className="price">{s.onRequest ? t.product.price_on_request : money(s.price, locale, s.currency)}</span>
            {s.sample && !s.onRequest && <span className="sample-flag">{t.product.sample_price}</span>}
          </p>
          {!s.onRequest && (
            <p className="availability" data-kind={s.inStock ? "stock" : "lead"}>{s.inStock ? t.product.in_stock : lead}</p>
          )}
          {s.onRequest ? (
            <Link className="btn btn--block" href={enquire}>{t.product.enquire}</Link>
          ) : (
            <AddToBag
              variants={variants}
              locale={locale}
              labels={{ add: t.product.add_to_bag, adding: t.product.adding, added: t.product.added, view_bag: t.product.view_bag, error: t.product.error_add, limit: t.product.bag_limit, size: t.product.size, choose_size: t.product.choose_size }}
            />
          )}
          <div className="buy-links">
            {piece?.appointment_only || s.onRequest ? (
              <Link href={href(`/client-service?piece=${encodeURIComponent(product.handle)}#appointment`)}>{t.product.book_appointment}</Link>
            ) : (
              <Link href={enquire}>{t.product.enquire}</Link>
            )}
            {product.categories?.some((c) => c.handle === "rings") && <Link href={href("/info/size-guide")}>{t.product.size_guide}</Link>}
          </div>

          {(product.metadata?.facts_draft === true || piece?.contains_antique) && (
            <div className="notes">
              {piece?.contains_antique && <p>{t.product.antique_note}</p>}
              {product.metadata?.facts_draft === true && <p className="muted">{t.product.facts_draft}</p>}
            </div>
          )}

          <div className="details">
            {(product.description || specs.length > 0) && (
              <details open>
                <summary>{t.product.details}</summary>
                <div className="body">
                  {product.description && <p>{product.description}</p>}
                  {specs.length > 0 && (
                    <dl className="spec">
                      {specs.map(([k, v]) => <div key={k} className="spec-row"><dt>{k}</dt><dd>{v}</dd></div>)}
                    </dl>
                  )}
                </div>
              </details>
            )}
            <details>
              <summary>{t.product.delivery_title}</summary>
              <div className="body">
                {settings.delivery_note && <p>{settings.delivery_note}</p>}
                {settings.duties_notice && <p>{settings.duties_notice}</p>}
                <p>{t.product.packaging}</p>
                <p className="body-links"><Link href={href("/info/delivery")}>{t.home.service_delivery}</Link> · <Link href={href("/info/returns")}>{t.home.service_returns}</Link></p>
              </div>
            </details>
            <details>
              <summary>{t.product.care}</summary>
              <div className="body">
                {piece?.care && <p>{piece.care}</p>}
                <p className="body-links"><Link href={href("/info/care")}>{t.home.service_care}</Link></p>
              </div>
            </details>
          </div>
        </div>
      </div>

      {related.length > 0 && product.collection && (
        <section className="section wrap related" aria-labelledby="related-title">
          <div className="section-head">
            <h2 id="related-title">{fill(t.product.more_from, { collection: product.collection.title })}</h2>
            <Link href={href(`/collections/${product.collection.handle}`)}>{fill(t.home.see_all, { name: product.collection.title })}</Link>
          </div>
          <ul className="scroll-row fade-edges">
            {related.map((p) => <ProductCard key={p.id} product={p} locale={locale} t={t} wished={wished.has(p.id)} />)}
          </ul>
        </section>
      )}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
    </>
  )
}
