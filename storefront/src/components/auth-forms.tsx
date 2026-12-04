"use client"

import { useRef, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { completeAccount, requestAccount, requestPasswordReset, resetPassword, signIn, signOut } from "@/lib/actions/account"
import type { Dictionary } from "@/lib/dictionary"
import { Turnstile, TURNSTILE_SITE_KEY, type TurnstileHandle } from "./turnstile"

type T = Dictionary["account"]
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** Shared field with blur-first validation: errors appear on leaving a field, then update as the person types. */
function Field({ id, label, type = "text", value, onChange, error, onBlur, auto, hint, inputMode, reveal }: {
  id: string; label: string; type?: string; value: string; onChange: (v: string) => void; error?: string; onBlur?: () => void; auto?: string; hint?: string; inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"]
  /** Labels for a show and hide button on a password field. */
  reveal?: { show: string; hide: string }
}) {
  const [shown, setShown] = useState(false)
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <div className={reveal ? "input-wrap" : undefined}>
        <input id={id} className="input" type={reveal && shown ? "text" : type} value={value} autoComplete={auto} inputMode={inputMode} aria-invalid={!!error}
          autoCapitalize={type === "text" ? undefined : "none"} spellCheck={type === "text" ? undefined : false}
          aria-describedby={error ? `${id}-e` : hint ? `${id}-h` : undefined} onChange={(e) => onChange(e.target.value)} onBlur={onBlur} />
        {reveal && (
          <button type="button" className="reveal" aria-pressed={shown} onClick={() => setShown((v) => !v)}>
            {shown ? reveal.hide : reveal.show}
          </button>
        )}
      </div>
      {hint && !error && <span id={`${id}-h`} className="small muted">{hint}</span>}
      {error && <span id={`${id}-e`} className="field-error">{error}</span>}
    </div>
  )
}

/** One request at a time. A dropped connection calls onError instead of failing silently. */
function useBusy(onError?: () => void) {
  const ref = useRef(false)
  const [busy, setBusy] = useState(false)
  const run = async (fn: () => Promise<void>) => {
    if (ref.current) return
    ref.current = true
    setBusy(true)
    try { await fn() } catch (e) {
      if (typeof (e as { digest?: unknown })?.digest === "string" && (e as { digest: string }).digest.startsWith("NEXT_REDIRECT")) throw e
      onError?.()
    } finally { ref.current = false; setBusy(false) }
  }
  return [busy, run] as const
}

/** The visitor's security-check token, or null while the check is not passed (the form then asks for it). */
const checkToken = (ts: React.RefObject<TurnstileHandle | null>) => {
  const token = ts.current?.token() ?? ""
  return TURNSTILE_SITE_KEY && !token ? null : token
}

/** Moves focus to the first field that has an error, in form order. */
const focusFirst = (order: [string, string | undefined][]) => {
  const hit = order.find(([, e]) => e)
  if (hit) document.getElementById(hit[0])?.focus()
}

export function SignInForm({ t, locale, next }: { t: T; locale: string; next?: string }) {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [err, setErr] = useState<{ email?: string; password?: string; form?: string }>({})
  const [busy, run] = useBusy(() => setErr({ form: t.errors.generic }))
  const router = useRouter()
  const ts = useRef<TurnstileHandle>(null)
  const emailErr = (v: string) => (EMAIL.test(v.trim()) ? undefined : t.errors.email)
  return (
    <form className="auth-form" noValidate onSubmit={(e) => { e.preventDefault(); run(async () => {
      const ee = emailErr(email)
      if (ee || !password) {
        const pe = !password ? t.errors.password_required : undefined
        setErr({ email: ee, password: pe }); focusFirst([["si-email", ee], ["si-pw", pe]]); return
      }
      const captcha = checkToken(ts)
      if (captcha === null) { setErr({ form: t.errors.check }); return }
      const res = await signIn(email.trim(), password, captcha)
      if (!res.ok) ts.current?.reset()
      if (res.ok) {
        // Back to where sign-in was asked for: the wish list, or an order opened from its link.
        const dest = next === "wishlist" ? "/wishlist" : next && /^order_[A-Za-z0-9]{10,40}$/.test(next) ? `/order/${next}` : "/account"
        router.push(`/${locale}${dest}`); router.refresh()
      }
      else setErr({ form: res.error === "rate" ? t.errors.rate : res.error === "check" ? t.errors.check : t.errors.invalid })
    }) }}>
      <h2>{t.sign_in}</h2>
      {err.form && <p className="notice notice--alert" role="alert">{err.form}</p>}
      <Field id="si-email" label={t.email} type="email" auto="email" inputMode="email" value={email}
        onChange={(v) => { setEmail(v); if (err.email) setErr((x) => ({ ...x, email: emailErr(v) })) }}
        onBlur={() => email && setErr((x) => ({ ...x, email: emailErr(email) }))} error={err.email} />
      <Field id="si-pw" label={t.password} type="password" auto="current-password" value={password} reveal={{ show: t.show_password, hide: t.hide_password }}
        onChange={(v) => { setPassword(v); if (err.password && v) setErr((x) => ({ ...x, password: undefined })) }} error={err.password} />
      <Turnstile ref={ts} locale={locale} />
      <button type="submit" className="btn btn--block" aria-disabled={busy || undefined}>{busy ? t.signing_in : t.sign_in}</button>
      <Link className="small" href={`/${locale}/account/reset`}>{t.forgot}</Link>
    </form>
  )
}

export function RegisterForm({ t, locale }: { t: T; locale: string }) {
  const [v, setV] = useState({ first_name: "", last_name: "", email: "" })
  const [err, setErr] = useState<Record<string, string | undefined>>({})
  const [sentTo, setSentTo] = useState<string | null>(null)
  const [busy, run] = useBusy(() => setErr({ form: t.errors.generic }))
  const ts = useRef<TurnstileHandle>(null)
  const check = (k: string, val: string) =>
    k === "email" ? (EMAIL.test(val.trim()) ? undefined : t.errors.email)
    : val.trim() ? undefined : t.errors.required.replace("{field}", k === "first_name" ? t.first_name : t.last_name)
  const set = (k: keyof typeof v) => (val: string) => { setV((x) => ({ ...x, [k]: val })); if (err[k]) setErr((e) => ({ ...e, [k]: check(k, val) })) }
  const blur = (k: keyof typeof v) => () => v[k] && setErr((e) => ({ ...e, [k]: check(k, v[k]) }))
  // Chinese and Japanese names are written family name first, so the form asks in that order.
  const familyFirst = /^(zh|ja)/.test(locale)
  const first = <Field key="f" id="r-first" label={t.first_name} auto="given-name" value={v.first_name} onChange={set("first_name")} onBlur={blur("first_name")} error={err.first_name} />
  const last = <Field key="l" id="r-last" label={t.last_name} auto="family-name" value={v.last_name} onChange={set("last_name")} onBlur={blur("last_name")} error={err.last_name} />
  if (sentTo) {
    return (
      <div className="auth-form">
        <h2>{t.create}</h2>
        <p className="notice" role="status">{t.signup_sent.replace("{email}", sentTo)}</p>
      </div>
    )
  }
  return (
    <form className="auth-form" noValidate onSubmit={(e) => { e.preventDefault(); run(async () => {
      const errs = Object.fromEntries((Object.keys(v) as (keyof typeof v)[]).map((k) => [k, check(k, v[k])]))
      setErr(errs)
      const order: [string, string | undefined][] = familyFirst
        ? [["r-last", errs.last_name], ["r-first", errs.first_name], ["r-email", errs.email]]
        : [["r-first", errs.first_name], ["r-last", errs.last_name], ["r-email", errs.email]]
      if (Object.values(errs).some(Boolean)) { focusFirst(order); return }
      const captcha = checkToken(ts)
      if (captcha === null) { setErr({ form: t.errors.check }); return }
      const res = await requestAccount({ ...v, locale, captcha })
      ts.current?.reset()
      if (res.ok) setSentTo(v.email.trim().toLowerCase())
      else if (res.error === "email") setErr({ email: t.errors.email })
      else setErr({ form: res.error === "rate" ? t.errors.rate : res.error === "check" ? t.errors.check : t.errors.generic })
    }) }}>
      {err.form && <p className="notice notice--alert" role="alert">{err.form}</p>}
      <div className="form-grid form-grid--2">{familyFirst ? [last, first] : [first, last]}</div>
      <Field id="r-email" label={t.email} type="email" auto="email" inputMode="email" value={v.email} onChange={set("email")} onBlur={blur("email")} error={err.email} />
      <Turnstile ref={ts} locale={locale} />
      <button type="submit" className="btn btn--quiet btn--block" aria-disabled={busy || undefined}>{busy ? t.sending : t.continue}</button>
    </form>
  )
}

/** From the emailed link: choose a password and the account is made and signed in. */
export function CreateAccountForm({ t, token, locale }: { t: T; token: string; locale: string }) {
  const [pw, setPw] = useState("")
  const [err, setErr] = useState<string>()
  const [state, setState] = useState<"form" | "expired" | "used">("form")
  const [busy, run] = useBusy(() => setErr(t.errors.generic))
  const router = useRouter()
  const ts = useRef<TurnstileHandle>(null)
  if (state !== "form") {
    return (
      <div className="auth-form">
        <p className="notice notice--alert" role="alert">{state === "used" ? t.errors.link_used : t.errors.link_expired}</p>
        <Link className="link-btn" href={`/${locale}/account`}>{state === "used" ? t.sign_in : t.start_again}</Link>
      </div>
    )
  }
  return (
    <form className="auth-form" noValidate onSubmit={(e) => { e.preventDefault(); run(async () => {
      if (pw.length < 10) { setErr(t.errors.password_short); document.getElementById("cp")?.focus(); return }
      const captcha = checkToken(ts)
      if (captcha === null) { setErr(t.errors.check); return }
      const res = await completeAccount(token, pw, captcha)
      if (!res.ok) ts.current?.reset()
      if (res.ok) { router.push(`/${locale}/account`); router.refresh(); return }
      if (res.error === "expired" || res.error === "used") setState(res.error)
      else setErr(res.error === "password_short" ? t.errors.password_short : res.error === "password_breached" ? t.errors.password_breached : res.error === "rate" ? t.errors.rate : res.error === "check" ? t.errors.check : t.errors.generic)
    }) }}>
      <p className="muted">{t.create_lead}</p>
      <Field id="cp" label={t.password} type="password" auto="new-password" hint={t.password_hint} value={pw} reveal={{ show: t.show_password, hide: t.hide_password }}
        onChange={(v) => { setPw(v); if (err) setErr(v.length >= 10 ? undefined : t.errors.password_short) }} error={err} />
      <Turnstile ref={ts} locale={locale} />
      <button type="submit" className="btn btn--block" aria-disabled={busy || undefined}>{busy ? t.creating : t.create}</button>
    </form>
  )
}

export function SignOutButton({ t, locale }: { t: T; locale: string }) {
  const [failed, setFailed] = useState(false)
  const [busy, run] = useBusy(() => setFailed(true))
  const router = useRouter()
  return (
    <button type="button" className="btn btn--quiet btn--small" aria-disabled={busy || undefined}
      onClick={() => run(async () => { setFailed(false); await signOut(locale); router.push(`/${locale}`); router.refresh() })}>
      {t.sign_out}
      {failed && <span className="sr-only" role="alert">{t.errors.generic}</span>}
    </button>
  )
}

export function ResetRequestForm({ t, locale }: { t: T; locale: string }) {
  const [email, setEmail] = useState("")
  const [sent, setSent] = useState(false)
  const [err, setErr] = useState<string>()
  const [formErr, setFormErr] = useState(false)
  const [busy, run] = useBusy(() => setFormErr(true))
  const [needCheck, setNeedCheck] = useState(false)
  const ts = useRef<TurnstileHandle>(null)
  if (sent) return <div className="auth-form"><p className="notice" role="status">{t.reset_sent}</p><Link className="more-link" href={`/${locale}/account`}>{t.back_to_sign_in}</Link></div>
  return (
    <form className="auth-form" noValidate onSubmit={(e) => { e.preventDefault(); run(async () => {
      setFormErr(false); setNeedCheck(false)
      if (!EMAIL.test(email.trim())) { setErr(t.errors.email); document.getElementById("rs-email")?.focus(); return }
      const captcha = checkToken(ts)
      if (captcha === null) { setNeedCheck(true); return }
      const res = await requestPasswordReset(email.trim(), locale, captcha)
      ts.current?.reset()
      if (res.ok) setSent(true); else setNeedCheck(true)
    }) }}>
      {formErr && <p className="notice notice--alert" role="alert">{t.errors.generic}</p>}
      {needCheck && <p className="notice notice--alert" role="alert">{t.errors.check}</p>}
      <Field id="rs-email" label={t.email} type="email" auto="email" inputMode="email" value={email} onChange={(v) => { setEmail(v); if (err) setErr(EMAIL.test(v.trim()) ? undefined : t.errors.email) }} error={err} />
      <Turnstile ref={ts} locale={locale} />
      <button type="submit" className="btn btn--block" aria-disabled={busy || undefined}>{busy ? t.sending : t.reset_send}</button>
      <Link className="small" href={`/${locale}/account`}>{t.back_to_sign_in}</Link>
    </form>
  )
}

export function ResetPasswordForm({ t, token, email, locale }: { t: T; token: string; email: string; locale: string }) {
  const [pw, setPw] = useState("")
  const [done, setDone] = useState(false)
  const [err, setErr] = useState<string>()
  const [expired, setExpired] = useState(false)
  const [busy, run] = useBusy(() => setErr(t.errors.generic))
  if (expired) {
    return (
      <div className="auth-form">
        <p className="notice notice--alert" role="alert">{t.errors.link_expired}</p>
        <Link className="link-btn" href={`/${locale}/account/reset`}>{t.request_new_link}</Link>
      </div>
    )
  }
  if (done) return <div className="auth-form"><p className="notice" role="status">{t.password_changed}</p><Link className="btn" href={`/${locale}/account`}>{t.sign_in}</Link></div>
  return (
    <form className="auth-form" noValidate onSubmit={(e) => { e.preventDefault(); run(async () => {
      if (pw.length < 10) { setErr(t.errors.password_short); document.getElementById("np")?.focus(); return }
      const res = await resetPassword(token, email, pw)
      if (res.ok) setDone(true)
      else if (res.error === "password_short") setErr(t.errors.password_short)
      else if (res.error === "password_breached") setErr(t.errors.password_breached)
      else if (res.error === "invalid") setExpired(true)
      else setErr(res.error === "rate" ? t.errors.rate : t.errors.generic)
    }) }}>
      <Field id="np" label={t.new_password} type="password" auto="new-password" hint={t.password_hint} value={pw} reveal={{ show: t.show_password, hide: t.hide_password }} onChange={(v) => { setPw(v); if (err) setErr(v.length >= 10 ? undefined : t.errors.password_short) }} error={err} />
      <button type="submit" className="btn btn--block" aria-disabled={busy || undefined}>{busy ? t.saving : t.set_password}</button>
    </form>
  )
}
