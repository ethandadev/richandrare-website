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
import { DetailsDrawer } from "@/components/details-drawer"
import { ServiceLinks } from "@/components/service-links"
import { CalendarIcon, MessageIcon, PhoneIcon, RulerIcon } from "@/components/icons"
import "@/components/pdp.css"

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
    [t.product.stone_details, piece?.stone_details],
    [t.product.certificate, piece?.certificate],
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

  const wishLabels = { add: t.product.wishlist_add, remove: t.product.wishlist_remove, signIn: t.product.wishlist_sign_in, signInLink: t.account.sign_in, error: t.product.wishlist_error }
  const heart = <WishButton productId={product.id} initial={wished.has(product.id)} locale={locale} className="icon-btn wish-square" labels={wishLabels} />
  const priceText = s.onRequest ? t.product.price_on_request : money(s.price, locale, s.currency)
  const phone = settings.cs_phone
  const isRing = product.categories?.some((c) => c.handle === "rings")
  const hasDetails = !!product.description || specs.length > 0 || !!piece?.care

  return (
    <>
      <div className="wrap pdp">
        <nav className="crumbs pdp-crumbs" aria-label="Breadcrumb">
          {product.collection && <Link href={href(`/collections/${product.collection.handle}`)}>{product.collection.title}</Link>}
          {product.collection && category && <span aria-hidden> / </span>}
          {category && <Link href={href(`/c/${category.handle}`)}>{category.name}</Link>}
        </nav>
        <Gallery
          images={images}
          name={product.title}
          labels={{ zoom: t.product.zoom, close: t.product.close, previous: t.product.previous, next: t.product.next, photo_of: t.product.photo_of, no_photo: t.product.photo_to_follow }}
          placeholder={piece?.photos_are_placeholders ? t.product.photos_placeholder : undefined}
        />
        <div className="buy">
          <div className="buy-head">
            <h1>{product.title}</h1>
            {piece?.item_number && <p className="ref tabular">{fill(t.product.item_number, { number: piece.item_number })}</p>}
          </div>

          {product.description && <p className="buy-intro">{product.description}</p>}
          {hasDetails && (
            <DetailsDrawer label={t.product.read_more} title={t.product.details} closeLabel={t.product.close}>
              {product.description && <p>{product.description}</p>}
              {specs.length > 0 && (
                <dl className="spec">
                  {specs.map(([k, v]) => <div key={k} className="spec-row"><dt>{k}</dt><dd>{v}</dd></div>)}
                </dl>
              )}
              {piece?.item_number && <p className="ref tabular">{fill(t.product.item_number, { number: piece.item_number })}</p>}
              {piece?.care && (
                <>
                  <h3>{t.product.care}</h3>
                  <p>{piece.care}</p>
                </>
              )}
            </DetailsDrawer>
          )}
          {piece?.contains_antique && (
            <div className="notes">
              <p>{t.product.antique_note}</p>
            </div>
          )}

          <div className="buy-box">
            <p className="price-line">
              <span className="price">{priceText}</span>
              {s.sample && !s.onRequest && <span className="sample-flag">{t.product.sample_price}</span>}
            </p>
            {!s.onRequest && (
              <p className="availability" data-kind={s.inStock ? "stock" : "lead"}>{s.inStock ? t.product.in_stock : lead}</p>
            )}
            {s.onRequest ? (
              <div className="add-row">
                <Link className="btn btn--block" href={enquire}>{t.product.enquire}</Link>
                {heart}
              </div>
            ) : (
              <AddToBag
                variants={variants}
                locale={locale}
                aside={heart}
                sticky={{ title: product.title, price: priceText }}
                askRingSize={!!isRing && variants.length <= 1}
                labels={{ add: t.product.add_to_bag, adding: t.product.adding, added: t.product.added, view_bag: t.product.view_bag, error: t.product.error_add, limit: t.product.bag_limit, size: t.product.size, choose_size: t.product.choose_size, ring_size: t.product.ring_size, choose_ring_size: t.product.choose_ring_size, ring_size_unsure: t.product.ring_size_unsure }}
              />
            )}
          </div>

          <ServiceLinks className="buy-services" items={[
            ...(!s.onRequest ? [{ href: enquire, label: t.product.enquire, icon: <MessageIcon /> }] : []),
            { href: href(`/client-service?piece=${encodeURIComponent(product.handle)}#appointment`), label: t.product.book_appointment, icon: <CalendarIcon /> },
            ...(phone ? [{ href: `tel:${phone.replace(/\s/g, "")}`, label: phone, icon: <PhoneIcon />, tabular: true }] : []),
            ...(isRing ? [{ href: href("/info/size-guide"), label: t.product.size_guide, icon: <RulerIcon /> }] : []),
          ]} />
        </div>
      </div>

      {related.length > 0 && product.collection && (
        <section className="section wrap related" aria-labelledby="related-title">
          <header className="related-head">
            <h2 id="related-title">{fill(t.product.more_from, { collection: product.collection.title })}</h2>
            <Link className="more-link" href={href(`/collections/${product.collection.handle}`)}>{fill(t.home.see_all, { name: product.collection.title })}</Link>
          </header>
          <ul className="scroll-row fade-edges">
            {related.map((p) => <ProductCard key={p.id} product={p} locale={locale} t={t} wished={wished.has(p.id)} />)}
          </ul>
        </section>
      )}

      <section className="pdp-services wrap" aria-label={t.home.services_title}>
        <div className="pdp-service">
          <h2>{t.product.delivery_title}</h2>
          {settings.delivery_note && <p>{settings.delivery_note}</p>}
          <p>{settings.duties_notice || t.bag.duties_default}</p>
          <p>{t.product.packaging}</p>
          <p className="pdp-service-links">
            <Link className="more-link" href={href("/info/delivery")}>{t.product.delivery_more}</Link>
            <Link className="more-link" href={href("/info/returns")}>{t.product.returns_more}</Link>
          </p>
        </div>
        <div className="pdp-service">
          <h2>{t.product.boutique_title}</h2>
          <p>{t.product.appointment_note}</p>
          <p className="pdp-service-links">
            <Link className="more-link" href={href(`/client-service?piece=${encodeURIComponent(product.handle)}#appointment`)}>{t.product.book_appointment}</Link>
          </p>
        </div>
      </section>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
    </>
  )
}
