"use client"

import { useRef, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { register, requestPasswordReset, resetPassword, signIn, signOut } from "@/lib/actions/account"
import type { Dictionary } from "@/lib/dictionary"

type T = Dictionary["account"]
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** Shared field with blur-first validation: errors appear on leaving a field, then update as the person types. */
function Field({ id, label, type = "text", value, onChange, error, onBlur, auto, hint, inputMode }: {
  id: string; label: string; type?: string; value: string; onChange: (v: string) => void; error?: string; onBlur?: () => void; auto?: string; hint?: string; inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"]
}) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input id={id} className="input" type={type} value={value} autoComplete={auto} inputMode={inputMode} aria-invalid={!!error}
        aria-describedby={error ? `${id}-e` : hint ? `${id}-h` : undefined} onChange={(e) => onChange(e.target.value)} onBlur={onBlur} />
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
  const emailErr = (v: string) => (EMAIL.test(v.trim()) ? undefined : t.errors.email)
  return (
    <form className="auth-form" noValidate onSubmit={(e) => { e.preventDefault(); run(async () => {
      const ee = emailErr(email)
      if (ee || !password) {
        const pe = !password ? t.errors.password_required : undefined
        setErr({ email: ee, password: pe }); focusFirst([["si-email", ee], ["si-pw", pe]]); return
      }
      const res = await signIn(email.trim(), password)
      if (res.ok) {
        // Back to where sign-in was asked for: the wish list, or an order opened from its link.
        const dest = next === "wishlist" ? "/wishlist" : next && /^order_[A-Za-z0-9]{10,40}$/.test(next) ? `/order/${next}` : "/account"
        router.push(`/${locale}${dest}`); router.refresh()
      }
      else setErr({ form: res.error === "rate" ? t.errors.rate : t.errors.invalid })
    }) }}>
      <h2>{t.sign_in}</h2>
      {err.form && <p className="notice notice--alert" role="alert">{err.form}</p>}
      <Field id="si-email" label={t.email} type="email" auto="email" inputMode="email" value={email}
        onChange={(v) => { setEmail(v); if (err.email) setErr((x) => ({ ...x, email: emailErr(v) })) }}
        onBlur={() => email && setErr((x) => ({ ...x, email: emailErr(email) }))} error={err.email} />
      <Field id="si-pw" label={t.password} type="password" auto="current-password" value={password}
        onChange={(v) => { setPassword(v); if (err.password && v) setErr((x) => ({ ...x, password: undefined })) }} error={err.password} />
      <button type="submit" className="btn btn--block" aria-disabled={busy || undefined}>{busy ? t.signing_in : t.sign_in}</button>
      <Link className="small" href={`/${locale}/account/reset`}>{t.forgot}</Link>
    </form>
  )
}

export function RegisterForm({ t, locale }: { t: T; locale: string }) {
  const [v, setV] = useState({ first_name: "", last_name: "", email: "", password: "" })
  const [err, setErr] = useState<Record<string, string | undefined>>({})
  const [busy, run] = useBusy(() => setErr({ form: t.errors.generic }))
  const router = useRouter()
  const check = (k: string, val: string) =>
    k === "email" ? (EMAIL.test(val.trim()) ? undefined : t.errors.email)
    : k === "password" ? (val.length >= 10 ? undefined : t.errors.password_short)
    : val.trim() ? undefined : t.errors.required.replace("{field}", k === "first_name" ? t.first_name : t.last_name)
  const set = (k: keyof typeof v) => (val: string) => { setV((x) => ({ ...x, [k]: val })); if (err[k]) setErr((e) => ({ ...e, [k]: check(k, val) })) }
  const blur = (k: keyof typeof v) => () => v[k] && setErr((e) => ({ ...e, [k]: check(k, v[k]) }))
  return (
    <form className="auth-form" noValidate onSubmit={(e) => { e.preventDefault(); run(async () => {
      const errs = Object.fromEntries((Object.keys(v) as (keyof typeof v)[]).map((k) => [k, check(k, v[k])]))
      setErr(errs)
      if (Object.values(errs).some(Boolean)) { focusFirst([["r-first", errs.first_name], ["r-last", errs.last_name], ["r-email", errs.email], ["r-pw", errs.password]]); return }
      const res = await register(v)
      if (res.ok) { router.push(`/${locale}/account`); router.refresh() }
      else if (res.error === "email") setErr({ email: t.errors.email })
      else setErr({ form: res.error === "exists" ? t.errors.exists : res.error === "password_short" ? t.errors.password_short : res.error === "rate" ? t.errors.rate : t.errors.invalid })
    }) }}>
      <h2>{t.create}</h2>
      {err.form && <p className="notice notice--alert" role="alert">{err.form}</p>}
      <div className="form-grid form-grid--2">
        <Field id="r-first" label={t.first_name} auto="given-name" value={v.first_name} onChange={set("first_name")} onBlur={blur("first_name")} error={err.first_name} />
        <Field id="r-last" label={t.last_name} auto="family-name" value={v.last_name} onChange={set("last_name")} onBlur={blur("last_name")} error={err.last_name} />
      </div>
      <Field id="r-email" label={t.email} type="email" auto="email" inputMode="email" value={v.email} onChange={set("email")} onBlur={blur("email")} error={err.email} />
      <Field id="r-pw" label={t.password} type="password" auto="new-password" hint={t.password_hint} value={v.password} onChange={set("password")} onBlur={blur("password")} error={err.password} />
      <button type="submit" className="btn btn--quiet btn--block" aria-disabled={busy || undefined}>{busy ? t.creating : t.create}</button>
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
  if (sent) return <div className="auth-form"><p className="notice" role="status">{t.reset_sent}</p><Link className="more-link" href={`/${locale}/account`}>{t.back_to_sign_in}</Link></div>
  return (
    <form className="auth-form" noValidate onSubmit={(e) => { e.preventDefault(); run(async () => {
      setFormErr(false)
      if (!EMAIL.test(email.trim())) { setErr(t.errors.email); document.getElementById("rs-email")?.focus(); return }
      await requestPasswordReset(email.trim(), locale); setSent(true)
    }) }}>
      {formErr && <p className="notice notice--alert" role="alert">{t.errors.generic}</p>}
      <Field id="rs-email" label={t.email} type="email" auto="email" inputMode="email" value={email} onChange={(v) => { setEmail(v); if (err) setErr(EMAIL.test(v.trim()) ? undefined : t.errors.email) }} error={err} />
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
      else if (res.error === "invalid") setExpired(true)
      else setErr(res.error === "rate" ? t.errors.rate : t.errors.generic)
    }) }}>
      <Field id="np" label={t.new_password} type="password" auto="new-password" hint={t.password_hint} value={pw} onChange={(v) => { setPw(v); if (err) setErr(v.length >= 10 ? undefined : t.errors.password_short) }} error={err} />
      <button type="submit" className="btn btn--block" aria-disabled={busy || undefined}>{busy ? t.saving : t.set_password}</button>
    </form>
  )
}
