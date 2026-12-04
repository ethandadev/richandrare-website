"use client"

import { useEffect, useRef, useState } from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"
import { loadStripe } from "@stripe/stripe-js/pure"
import type { Stripe } from "@stripe/stripe-js"
import { Elements, PaymentElement, useElements, useStripe } from "@stripe/react-stripe-js"
import { Turnstile, TURNSTILE_SITE_KEY, type TurnstileHandle } from "./turnstile"
import { completeOrder, saveDelivery, startPayment, type AddressInput, type FieldErrors } from "@/lib/actions/cart"
import type { Dictionary } from "@/lib/dictionary"
import { PhoneInput } from "./phone-input"

type T = Dictionary["checkout"]

/** A server action that redirects (an order placed) must keep redirecting; anything else thrown is a dropped connection. */
const isRedirect = (e: unknown) => typeof (e as { digest?: unknown })?.digest === "string" && (e as { digest: string }).digest.startsWith("NEXT_REDIRECT")
const failed = (e: unknown) => {
  if (isRedirect(e)) throw e
  return { ok: false as const, error: "network" }
}
type Props = {
  locale: string
  t: T
  privacyHref: string
  termsHref: string
  /** Country codes with their names, built on the server so the page hydrates with the same names. */
  countries: { code: string; name: string }[]
  dutiesNotice: string
  /** Boutiques where an order can be collected, in the order staff set. */
  pickupBoutiques: { handle: string; name: string; address: string }[]
  initial: Partial<AddressInput>
  ready: boolean
  totalLabel: string
}

const STRIPE_KEY = process.env.NEXT_PUBLIC_STRIPE_KEY || ""
let stripePromise: Promise<Stripe | null> | null = null
const getStripe = () => (stripePromise ??= STRIPE_KEY ? loadStripe(STRIPE_KEY) : Promise.resolve(null))

const EMPTY: AddressInput = {
  email: "", first_name: "", last_name: "", phone: "", address_1: "", address_2: "", city: "", province: "",
  postal_code: "", country_code: "", method: "insured", duties_ack: false, marketing: false, gift_message: "", boutique: "",
}

export function CheckoutForm(props: Props) {
  const { t, locale, countries: names, initial, pickupBoutiques } = props
  const [v, setV] = useState<AddressInput>({ ...EMPTY, ...initial, boutique: initial.boutique || pickupBoutiques[0]?.handle || "" })
  const [errors, setErrors] = useState<FieldErrors>({})
  const [touched, setTouched] = useState<Record<string, boolean>>({})
  // The step lives in the address (?step=delivery or ?step=payment), so the browser's Back button moves
  // between the two steps. With no step in the address, a bag with saved delivery details opens on payment.
  const router = useRouter()
  const pathname = usePathname()
  const params = useSearchParams()
  const saved = useRef(props.ready)
  const asked = params.get("step")
  const step: "delivery" | "payment" = (asked === "payment" || (!asked && props.ready)) && saved.current ? "payment" : "delivery"
  const setStep = (next: "delivery" | "payment") => {
    const q = new URLSearchParams(params.toString())
    q.set("step", next)
    router.push(`${pathname}?${q}`, { scroll: false })
  }
  // Write the opening step into the address, so Back from payment returns to delivery.
  useEffect(() => {
    if (asked) return
    const q = new URLSearchParams(params.toString())
    q.set("step", step)
    router.replace(`${pathname}?${q}`, { scroll: false })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const [saving, setSaving] = useState(false)
  const busy = useRef(false)
  const formAlert = useRef<HTMLParagraphElement>(null)
  const stepChanged = useRef(false)

  // When the step changes, bring its heading into view and move focus there; the form above it shrinks on phones.
  useEffect(() => {
    if (!stepChanged.current) { stepChanged.current = true; return }
    const h = document.querySelector<HTMLElement>(step === "payment" ? ".step:not(.step--done) h2" : ".step h2")
    if (!h) return
    h.setAttribute("tabindex", "-1")
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    h.scrollIntoView({ block: "start", behavior: reduce ? "auto" : "smooth" })
    h.focus({ preventScroll: true })
  }, [step])

  const pickup = v.method === "pickup"
  const place = pickupBoutiques.find((b) => b.handle === v.boutique) ?? pickupBoutiques[0]
  const needsDuties = !pickup && !!v.country_code && v.country_code !== "hk"

  const label: Record<string, string> = {
    email: t.email, first_name: t.first_name, last_name: t.last_name, phone: t.phone, address_1: t.address_1, city: t.city, country_code: t.country,
  }
  const message = (k: keyof FieldErrors, code?: string) => {
    if (!code) return undefined
    if (code === "email") return t.errors.email
    if (code === "country") return t.errors.country
    if (code === "duties") return t.duties_ack_required
    return (k === "country_code" ? t.errors.choose : t.errors.required).replace("{field}", label[k as string] ?? "")
  }

  const check = (k: keyof AddressInput, val: AddressInput): string | undefined => {
    const s = String(val[k] ?? "").trim()
    if (k === "email") return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s) ? undefined : "email"
    if (["first_name", "last_name", "phone"].includes(k)) return s ? undefined : "required"
    if (val.method === "pickup") return undefined
    if (["address_1", "city"].includes(k)) return s ? undefined : "required"
    if (k === "country_code") return names.some((n) => n.code === s) ? undefined : s ? "country" : "required"
    if (k === "duties_ack") return val.country_code && val.country_code !== "hk" && !val.duties_ack ? "duties" : undefined
    return undefined
  }

  const set = <K extends keyof AddressInput>(k: K, value: AddressInput[K]) => {
    const next = { ...v, [k]: value }
    setV(next)
    // Re-check as they type only once a field has already shown an error.
    if (errors[k]) setErrors((e) => ({ ...e, [k]: check(k, next) }))
  }
  const blur = (k: keyof AddressInput) => {
    setTouched((x) => ({ ...x, [k]: true }))
    const err = check(k, { ...v, [k]: k === "email" ? v.email.trim() : v[k] })
    setErrors((e) => ({ ...e, [k]: err }))
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (busy.current) return
    const keys: (keyof AddressInput)[] = ["email", "first_name", "last_name", "phone", "address_1", "city", "country_code", "duties_ack"]
    const errs: FieldErrors = {}
    for (const k of keys) {
      const er = check(k, v)
      if (er) errs[k] = er
    }
    setErrors(errs)
    if (Object.values(errs).some(Boolean)) {
      const first = keys.find((k) => errs[k])
      document.getElementById(`f-${first}`)?.focus()
      return
    }
    busy.current = true
    setSaving(true)
    const res = await saveDelivery({ ...v, email: v.email.trim() }, locale).catch(() => ({ ok: false as const, errors: { form: "network" } as FieldErrors }))
    busy.current = false
    setSaving(false)
    if (res.ok) { saved.current = true; setStep("payment") }
    else if (res.errors.form === "empty") window.location.assign(`/${locale}/bag`) // the bag emptied in another tab
    else {
      setErrors(res.errors)
      // The notice sits above the form; move to it so a keyboard or screen reader user hears it.
      if (res.errors.form) requestAnimationFrame(() => formAlert.current?.focus())
    }
  }

  const field = (k: keyof AddressInput, opts: { label: string; type?: string; auto?: string; inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"]; required?: boolean; wide?: boolean }) => {
    const err = message(k as keyof FieldErrors, errors[k as keyof FieldErrors])
    return (
      <div className={`field${opts.wide ? " field--wide" : ""}`}>
        <label htmlFor={`f-${k}`}>{opts.label}</label>
        <input
          id={`f-${k}`}
          className="input"
          type={opts.type ?? "text"}
          autoComplete={opts.auto}
          inputMode={opts.inputMode}
          value={String(v[k] ?? "")}
          aria-invalid={!!err}
          aria-describedby={err ? `e-${k}` : undefined}
          onChange={(e) => set(k, e.target.value as never)}
          onBlur={() => blur(k)}
        />
        {err && <span id={`e-${k}`} className="field-error">{err}</span>}
      </div>
    )
  }

  const indicator = (
    <ol className="steps" aria-label={t.steps_label}>
      <li aria-current={step === "delivery" ? "step" : undefined} data-done={step === "payment" || undefined}><span className="tabular">1</span> {t.delivery}</li>
      <li aria-current={step === "payment" ? "step" : undefined}><span className="tabular">2</span> {t.payment}</li>
    </ol>
  )

  if (step === "payment") {
    return (
      <>
        {indicator}
        <section className="step step--done">
          <div className="step-head">
            <h2>{t.delivery}</h2>
            <button type="button" className="link-btn" onClick={() => setStep("delivery")}>{t.edit}</button>
          </div>
          <p className="muted">
            {v.email || initial.email}<br />
            {pickup ? t.pickup_at.replace("{place}", place?.address ?? "") : `${t.delivery_to} ${[v.address_1, v.city, names.find((n) => n.code === v.country_code)?.name].filter(Boolean).join(", ")}`}
          </p>
        </section>
        <Payment {...props} showDuties={needsDuties} />
      </>
    )
  }

  return (
    <form onSubmit={submit} noValidate>
      {indicator}
      {errors.form && <p ref={formAlert} tabIndex={-1} className="notice notice--alert" role="alert">{t.errors.delivery}</p>}
      <section className="step">
        <h2>{t.contact}</h2>
        <div className="form-grid form-grid--2">
          {field("email", { label: t.email, type: "email", auto: "email", inputMode: "email", wide: true })}
          <div className="field field--wide">
            <label htmlFor="f-phone">{t.phone}</label>
            <PhoneInput
              id="f-phone" value={v.phone} locale={locale} invalid={!!message("phone", errors.phone)} describedBy={errors.phone ? "e-phone" : undefined}
              labels={{ country: t.phone_country, search: t.phone_search, none: t.phone_no_match }}
              onChange={(x) => set("phone", x as never)} onBlur={() => blur("phone")}
            />
            {message("phone", errors.phone) && <span id="e-phone" className="field-error">{message("phone", errors.phone)}</span>}
          </div>
        </div>
      </section>

      <section className="step">
        <h2>{t.method}</h2>
        <div className="choice" role="radiogroup" aria-label={t.method}>
          <label>
            <input type="radio" name="method" value="insured" checked={!pickup} onChange={() => set("method", "insured")} />
            <span><strong>{t.method_insured}</strong><br /><span className="muted small">{t.method_insured_note}</span></span>
          </label>
          <label>
            <input type="radio" name="method" value="pickup" checked={pickup} onChange={() => set("method", "pickup")} />
            <span><strong>{t.method_pickup}</strong><br /><span className="muted small">{t.method_pickup_note}</span></span>
          </label>
        </div>
        {pickup && pickupBoutiques.length > 1 && (
          <div className="choice choice--sub" role="radiogroup" aria-label={t.pickup_boutique}>
            {pickupBoutiques.map((b) => (
              <label key={b.handle}>
                <input type="radio" name="boutique" value={b.handle} checked={place?.handle === b.handle} onChange={() => set("boutique", b.handle)} />
                <span><strong>{b.name}</strong><br /><span className="muted small">{b.address}</span></span>
              </label>
            ))}
          </div>
        )}
      </section>

      <section className="step">
        <h2>{t.delivery}</h2>
        <div className="form-grid form-grid--2">
          {field("first_name", { label: t.first_name, auto: "given-name" })}
          {field("last_name", { label: t.last_name, auto: "family-name" })}
          {!pickup && (
            <>
              <div className="field field--wide">
                <label htmlFor="f-country_code">{t.country}</label>
                <select
                  id="f-country_code"
                  className="select"
                  autoComplete="country"
                  value={v.country_code}
                  aria-invalid={!!errors.country_code}
                  aria-describedby={errors.country_code ? "e-country_code" : undefined}
                  onChange={(e) => set("country_code", e.target.value)}
                  onBlur={() => blur("country_code")}
                >
                  <option value="">{t.choose_country}</option>
                  {names.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
                </select>
                {errors.country_code && <span id="e-country_code" className="field-error">{message("country_code", errors.country_code)}</span>}
              </div>
              {field("address_1", { label: t.address_1, auto: "address-line1", wide: true })}
              {field("address_2", { label: t.address_2, auto: "address-line2", wide: true })}
              {field("city", { label: t.city, auto: "address-level2" })}
              {field("province", { label: t.province, auto: "address-level1" })}
              {field("postal_code", { label: t.postal_code, auto: "postal-code" })}
            </>
          )}
        </div>
        {needsDuties && (
          <div className="duties">
            <p className="notice">{props.dutiesNotice}</p>
            <label className="check">
              <input id="f-duties_ack" type="checkbox" checked={v.duties_ack} aria-invalid={!!errors.duties_ack} onChange={(e) => set("duties_ack", e.target.checked)} />
              <span>{t.duties_ack}</span>
            </label>
            {errors.duties_ack && <span className="field-error">{t.duties_ack_required}</span>}
          </div>
        )}
        <label className="check">
          <input type="checkbox" checked={v.marketing} onChange={(e) => set("marketing", e.target.checked)} />
          <span>{t.marketing}</span>
        </label>
      </section>

      <button type="submit" className="btn btn--block" aria-disabled={saving || undefined}>{saving ? t.saving : t.continue_to_payment}</button>
      <p className="small muted fine">
        <Link href={props.privacyHref}>{t.privacy}</Link>
      </p>
    </form>
  )
}

/** The card form in the shop's own colours and type, read from the page so it follows the light or dark theme. */
function stripeAppearance() {
  const css = getComputedStyle(document.documentElement)
  const v = (name: string, fallback: string) => css.getPropertyValue(name).trim() || fallback
  const paper = v("--paper", "#ffffff")
  const dark = css.colorScheme === "dark"
  const focus = v("--focus", "#2f6f84")
  const line = v("--field-line", "#848d9a")
  return {
    theme: dark ? ("night" as const) : ("stripe" as const),
    variables: {
      colorPrimary: focus, colorBackground: paper, colorText: v("--ink", "#1b2638"), colorTextSecondary: v("--ink-2", "#4f5b6b"),
      colorDanger: v("--alert", "#a1312b"), fontFamily: '"Instrument Sans", system-ui, sans-serif', fontSizeBase: "16px", borderRadius: "2px", spacingUnit: "4px",
    },
    rules: {
      ".Input": { border: `1px solid ${line}`, boxShadow: "none", padding: "12px 14px" },
      ".Input:focus": { borderColor: focus, boxShadow: `0 0 0 1px ${focus}` },
      ".Label": { fontSize: "0.875rem" },
      ".Tab": { border: `1px solid ${line}`, boxShadow: "none" },
      ".Tab--selected": { borderColor: focus, boxShadow: `0 0 0 1px ${focus}` },
    },
  }
}

function Payment(props: Props & { showDuties?: boolean }) {
  const { t, locale } = props
  const [state, setState] = useState<"idle" | "loading" | "ready" | "error">("idle")
  const [failure, setFailure] = useState<string>("")
  const [session, setSession] = useState<{ provider: string; clientSecret: string | null } | null>(null)
  const started = useRef(false)
  const ts = useRef<TurnstileHandle>(null)

  const load = async (captcha: string) => {
    setState("loading")
    const res = await startPayment(captcha).catch(() => ({ ok: false as const, error: "network" }))
    // The token is used up whatever the answer, so a retry needs a fresh one.
    ts.current?.reset()
    if (!res.ok) {
      setFailure(res.error)
      setState("error")
      return
    }
    setSession({ provider: res.provider, clientSecret: res.clientSecret })
    setState("ready")
  }
  // A payment session is a server call, never part of rendering. It starts once the security
  // check has passed (at once when no check is configured, as on a developer's machine).
  const begin = (captcha: string) => {
    if (started.current) return
    started.current = true
    void load(captcha)
  }
  useEffect(() => {
    if (!TURNSTILE_SITE_KEY) begin("")
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const retry = () => {
    started.current = false
    setState("idle")
    // A fresh token may already be waiting; if not, the widget starts the session when it passes.
    const token = ts.current?.token() ?? ""
    if (token || !TURNSTILE_SITE_KEY) begin(token)
  }

  return (
    <section className="step">
      <h2>{t.payment}</h2>
      {props.showDuties && <p className="notice small">{props.dutiesNotice}</p>}
      <Turnstile ref={ts} locale={locale} onToken={(tok) => { if (tok) begin(tok) }} className={state === "ready" ? "turnstile--done" : undefined} />
      {state === "loading" || state === "idle" ? (
        <div className="stripe-box" aria-busy="true"><p className="muted">{t.saving}</p></div>
      ) : state === "error" ? (
        <div className="notice notice--alert" role="alert">
          <p>{failure === "captcha" ? t.errors.check : t.errors.generic}</p>
          <button type="button" className="btn btn--quiet btn--small" onClick={retry}>{props.t.retry}</button>
        </div>
      ) : session?.provider.startsWith("pp_stripe") && session.clientSecret && STRIPE_KEY ? (
        <Elements stripe={getStripe()} options={{ clientSecret: session.clientSecret, locale: (locale.startsWith("zh") ? (locale === "zh-cn" ? "zh" : "zh-HK") : locale) as never, appearance: stripeAppearance(), fonts: [{ cssSrc: "https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400;500&display=swap" }] }}>
          {STRIPE_KEY.startsWith("pk_test") && <p className="notice small">{t.test_mode}</p>}
          <StripePay {...props} />
        </Elements>
      ) : (
        <TestOrder {...props} />
      )}
    </section>
  )
}

function StripePay({ t, locale, totalLabel, termsHref }: Props) {
  const stripe = useStripe()
  const elements = useElements()
  const [paying, setPaying] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [charged, setCharged] = useState(false)
  const busy = useRef(false)
  const pay = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!stripe || !elements || busy.current) return
    busy.current = true
    setPaying(true)
    setError(null)
    const { error: err } = await stripe.confirmPayment({
      elements,
      confirmParams: { return_url: `${window.location.origin}/${locale}/checkout/complete` },
      redirect: "if_required",
    })
    if (err) {
      setError(t.errors.payment_failed.replace("{reason}", err.message ?? ""))
      busy.current = false
      setPaying(false)
      return
    }
    await confirm()
  }
  // The card has been charged by now, so a failure here must never ask for a second payment: it only retries the confirmation.
  const confirm = async () => {
    busy.current = true
    setPaying(true)
    setError(null)
    const res = await completeOrder(locale).catch(failed)
    if (res && !res.ok) {
      setCharged(true)
      setError(t.errors.confirm_failed)
      busy.current = false
      setPaying(false)
    }
  }
  return (
    <form onSubmit={pay} className="pay-form">
      <div className="stripe-box" hidden={charged}><PaymentElement /></div>
      {error && <p className="field-error" role="alert">{error}</p>}
      {charged ? (
        <button type="button" className="btn btn--block" aria-disabled={paying || undefined} onClick={() => { if (!busy.current) void confirm() }}>{paying ? t.paying : t.confirm_retry}</button>
      ) : (
        <button type="submit" className="btn btn--block" aria-disabled={paying || !stripe || undefined}>{paying ? t.paying : t.pay.replace("{amount}", totalLabel)}</button>
      )}
      <p className="small muted fine">{t.secure} <Link href={termsHref}>{t.terms}</Link></p>
    </form>
  )
}

function TestOrder({ t, locale, termsHref, totalLabel }: Props) {
  const [placing, setPlacing] = useState(false)
  const [error, setError] = useState(false)
  const busy = useRef(false)
  return (
    <form
      className="pay-form"
      onSubmit={async (e) => {
        e.preventDefault()
        if (busy.current) return
        busy.current = true
        setPlacing(true)
        setError(false)
        const res = await completeOrder(locale).catch(failed)
        if (res && !res.ok) {
          setError(true)
          busy.current = false
          setPlacing(false)
        }
      }}
    >
      <p className="notice">{t.no_stripe}</p>
      {error && <p className="field-error" role="alert">{t.errors.generic}</p>}
      <button type="submit" className="btn btn--block" aria-disabled={placing || undefined}>{placing ? t.paying : t.place_test_order.replace("{amount}", totalLabel)}</button>
      <p className="small muted fine"><Link href={termsHref}>{t.terms_order}</Link></p>
    </form>
  )
}
