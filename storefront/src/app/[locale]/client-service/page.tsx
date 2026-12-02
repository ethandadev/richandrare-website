import type { Metadata } from "next"
import type { Locale } from "@/lib/i18n"
import { getDictionary } from "@/lib/dictionary"
import { getBoutiques, getSettings } from "@/lib/data/content"
import { getProduct } from "@/lib/data/catalog"
import { AppointmentForm } from "@/components/appointment-form"
import { BoutiqueMap } from "@/components/boutique-map"
import { pageMeta } from "@/lib/seo"

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  const t = await getDictionary(locale as Locale)
  return pageMeta(locale as Locale, "/client-service", { title: t.service.title, description: t.service.intro })
}

const tel = (n: string) => `tel:${n.replace(/[^\d+]/g, "")}`

export default async function ClientServicePage({ params, searchParams }: {
  params: Promise<{ locale: string }>
  searchParams: Promise<{ piece?: string }>
}) {
  const { locale: raw } = await params
  const { piece } = await searchParams
  const locale = raw as Locale
  const handle = typeof piece === "string" && /^[a-z0-9-]{1,120}$/.test(piece) ? piece : null
  const [t, settings, boutiques, product] = await Promise.all([
    getDictionary(locale),
    getSettings(locale),
    getBoutiques(locale),
    handle ? getProduct(handle, locale).catch(() => null) : Promise.resolve(null),
  ])
  const s = t.service
  const mapLabels = { google: s.directions_google, apple: s.directions_apple, amap: s.directions_amap, alt: s.map_alt }
  const pieceName = product
    ? product.piece?.item_number ? s.piece_name.replace("{name}", product.title).replace("{number}", product.piece.item_number) : product.title
    : null

  return (
    <div className="wrap service">
      <header className="service-head">
        <h1>{s.title}</h1>
        <dl className="service-lines">
          {settings.cs_email && (<><dt>{s.email}</dt><dd><a href={`mailto:${settings.cs_email}`}>{settings.cs_email}</a></dd></>)}
          {settings.cs_phone && (<><dt>{s.phone}</dt><dd className="tabular"><a href={tel(settings.cs_phone)}>{settings.cs_phone}</a></dd></>)}
          {settings.whatsapp && (<><dt>{s.whatsapp}</dt><dd className="tabular"><a href={`https://wa.me/${settings.whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer">{settings.whatsapp}</a></dd></>)}
          {settings.wechat && (<><dt>{s.wechat}</dt><dd>{settings.wechat}</dd></>)}
        </dl>
      </header>

      <section className="section" aria-labelledby="boutiques-title">
        <h2 id="boutiques-title" className="sr-only">{t.home.boutiques_title}</h2>
        <div className="boutiques">
          {boutiques.map((b) => (
            <div className="boutique" key={b.id} id={b.handle}>
              <h3>{b.name}</h3>
              <BoutiqueMap boutique={b} locale={locale} labels={mapLabels} />
              <dl>
                <dt className="sr-only">{s.address}</dt>
                <dd className="addr">{b.address}</dd>
                <dt>{s.hours}</dt>
                <dd>{b.hours}</dd>
                {b.phone && (<><dt>{s.phone}</dt><dd className="tabular"><a href={tel(b.phone)}>{b.phone}</a></dd></>)}
                {b.contact_phone && (
                  <><dt>{b.contact_name ? s.contact : s.phone}</dt><dd className="tabular">{b.contact_name && <span>{b.contact_name}{s.list_sep}</span>}<a href={tel(b.contact_phone)}>{b.contact_phone}</a></dd></>
                )}
                {b.email && (<><dt>{s.email}</dt><dd><a href={`mailto:${b.email}`}>{b.email}</a></dd></>)}
              </dl>
              {b.accepts_pickup && <p className="small muted">{s.pickup}</p>}
            </div>
          ))}
        </div>
      </section>

      <section className="section appt" id="appointment" aria-labelledby="appointment-title">
        <div className="appt-intro">
          <h2 id="appointment-title">{product ? s.enquiry_title : s.appointment_title}</h2>
          <p>{product ? s.enquiry_intro : s.appointment_intro}</p>
        </div>
        <AppointmentForm
          locale={locale}
          productId={product?.id ?? null}
          boutiques={boutiques.map((b) => ({ handle: b.handle, name: b.name }))}
          labels={{
            name: s.name, email: s.email, phone: s.phone, optional: t.common.optional, kind: s.kind,
            kind_boutique: s.kind_boutique, kind_video: s.kind_video, kind_enquiry: s.kind_enquiry, boutique: s.boutique,
            preferred_date: s.preferred_date, contact_by: s.contact_by, message: s.message, send: s.send, sending: s.sending,
            sent: s.sent, error: s.error, about_piece: pieceName ? s.about_piece.replace("{name}", pieceName) : null,
            required: t.checkout.errors.required, email_invalid: t.checkout.errors.email, whatsapp: s.whatsapp, wechat: s.wechat, phone_needed: s.phone_needed, phone_country: s.phone_country, phone_search: s.phone_search, phone_no_match: s.phone_no_match, wechat_id: s.wechat_id,
            optional_paren: t.common.optional_paren, question: s.question, send_question: s.send_question, busy: s.busy, check: s.check,
          }}
        />
      </section>
    </div>
  )
}
