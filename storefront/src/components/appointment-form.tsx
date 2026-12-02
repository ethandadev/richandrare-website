"use client"

import { useEffect, useRef, useState } from "react"
import Script from "next/script"
import { PhoneInput } from "./phone-input"
import { requestAppointment, type AppointmentInput } from "@/lib/actions/account"

type Labels = {
  name: string; email: string; phone: string; optional: string; kind: string; kind_boutique: string; kind_video: string; kind_enquiry: string
  boutique: string; preferred_date: string; contact_by: string; message: string; send: string; sending: string; sent: string; error: string
  phone_needed: string; wechat_id: string; phone_country: string; phone_search: string; phone_no_match: string
  optional_paren: string; question: string; send_question: string; busy: string; check: string
  about_piece: string | null; required: string; email_invalid: string; whatsapp: string; wechat: string
}
type Kind = AppointmentInput["kind"]
type Contact = AppointmentInput["preferred_contact"]

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@.]{2,}$/
const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || ""

declare global {
  interface Window { turnstile?: { render: (el: HTMLElement, o: Record<string, unknown>) => string; reset: (id?: string) => void } }
}

export function AppointmentForm({ labels: l, locale, boutiques, productId }: {
  labels: Labels; locale: string; boutiques: { handle: string; name: string }[]; productId: string | null
}) {
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [phone, setPhone] = useState("")
  const [kind, setKind] = useState<Kind>(productId ? "enquiry" : "boutique")
  const [boutique, setBoutique] = useState(boutiques[0]?.handle || "")
  const [date, setDate] = useState("")
  const [contact, setContact] = useState<Contact>("email")
  const [message, setMessage] = useState("")
  const [err, setErr] = useState<{ name?: string; email?: string; phone?: string; message?: string; form?: string }>({})
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState(false)
  const running = useRef(false)
  const token = useRef("")
  const widget = useRef<HTMLDivElement>(null)
  const widgetId = useRef<string | undefined>(undefined)
  const doneRef = useRef<HTMLParagraphElement>(null)

  const renderWidget = () => {
    if (!SITE_KEY || !widget.current || !window.turnstile || widgetId.current) return
    widgetId.current = window.turnstile.render(widget.current, { sitekey: SITE_KEY, callback: (t: string) => { token.current = t }, language: locale })
  }
  useEffect(renderWidget)
  useEffect(() => { if (done) doneRef.current?.focus() }, [done])

  const nameErr = (v: string) => (v.trim() ? undefined : l.required.replace("{field}", l.name))
  const emailErr = (v: string) => (EMAIL.test(v.trim()) ? undefined : l.email_invalid)
  // Phone, WhatsApp and WeChat need a number or ID to reach the client.
  const phoneErr = (v: string, by: Contact = contact) => (by === "email" || v.trim() ? undefined : l.phone_needed)
  // A question needs the question itself; for a visit or a call the message is optional.
  const messageErr = (v: string, k: Kind = kind) => (k !== "enquiry" || v.trim() ? undefined : l.required.replace("{field}", l.question))
  const formErr = useRef<HTMLParagraphElement>(null)
  useEffect(() => { if (err.form) formErr.current?.focus() }, [err.form])

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (running.current) return
    const ne = nameErr(name), ee = emailErr(email), pe = phoneErr(phone), me = messageErr(message)
    if (ne || ee || pe || me) { setErr({ name: ne, email: ee, phone: pe, message: me }); document.getElementById(ne ? "ap-name" : ee ? "ap-email" : pe ? "ap-phone" : "ap-msg")?.focus(); return }
    running.current = true
    setBusy(true)
    try {
      const res = await requestAppointment({
        name, email, phone, preferred_contact: contact, kind, boutique_handle: kind === "boutique" ? boutique : "",
        preferred_date: kind === "enquiry" ? "" : date, message, product_id: productId || "", locale, turnstile_token: token.current,
      })
      if (res.ok) setDone(true)
      else {
        const next = { name: res.errors.name ? l.required.replace("{field}", l.name) : undefined, email: res.errors.email ? l.email_invalid : undefined, phone: res.errors.phone ? l.phone_needed : undefined, form: res.errors.form === "busy" ? l.busy : res.errors.form === "check" ? l.check : res.errors.form ? l.error : undefined }
        setErr(next)
        if (!next.form) document.getElementById(next.name ? "ap-name" : next.email ? "ap-email" : "ap-phone")?.focus()
        if (widgetId.current) window.turnstile?.reset(widgetId.current)
        token.current = ""
      }
    } catch {
      // A dropped connection: say so beside the button and keep everything typed.
      setErr({ form: l.error })
    } finally {
      running.current = false
      setBusy(false)
    }
  }

  if (done) return <p ref={doneRef} tabIndex={-1} className="notice appt-done" role="status">{l.sent}</p>

  return (
    <form className="appt-form" noValidate onSubmit={submit}>
      {SITE_KEY && <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit" strategy="afterInteractive" onReady={renderWidget} />}
      {l.about_piece && <p className="appt-piece">{l.about_piece}</p>}

      <fieldset className="choice choice--row">
        <legend className="label">{l.kind}</legend>
        {(["boutique", "video", "enquiry"] as Kind[]).map((k) => (
          <label key={k}>
            <input type="radio" name="kind" value={k} checked={kind === k} onChange={() => { setKind(k); if (err.message) setErr((x) => ({ ...x, message: messageErr(message, k) })) }} />
            <span>{k === "boutique" ? l.kind_boutique : k === "video" ? l.kind_video : l.kind_enquiry}</span>
          </label>
        ))}
      </fieldset>

      {kind === "boutique" && boutiques.length > 1 && (
        <div className="field">
          <label htmlFor="ap-boutique">{l.boutique}</label>
          <select id="ap-boutique" className="select" value={boutique} onChange={(e) => setBoutique(e.target.value)}>
            {boutiques.map((b) => <option key={b.handle} value={b.handle}>{b.name}</option>)}
          </select>
        </div>
      )}

      <div className="field">
        <label htmlFor="ap-name">{l.name}</label>
        <input id="ap-name" className="input" autoComplete="name" value={name} aria-invalid={!!err.name} aria-describedby={err.name ? "ap-name-e" : undefined}
          onChange={(e) => { setName(e.target.value); if (err.name) setErr((x) => ({ ...x, name: nameErr(e.target.value) })) }}
          onBlur={() => name && setErr((x) => ({ ...x, name: nameErr(name) }))} />
        {err.name && <span id="ap-name-e" className="field-error">{err.name}</span>}
      </div>

      <div className="appt-pair">
        <div className="field">
          <label htmlFor="ap-email">{l.email}</label>
          <input id="ap-email" className="input" type="email" inputMode="email" autoComplete="email" value={email} aria-invalid={!!err.email} aria-describedby={err.email ? "ap-email-e" : undefined}
            onChange={(e) => { setEmail(e.target.value); if (err.email) setErr((x) => ({ ...x, email: emailErr(e.target.value) })) }}
            onBlur={() => { const v = email.trim(); setEmail(v); if (v) setErr((x) => ({ ...x, email: emailErr(v) })) }} />
          {err.email && <span id="ap-email-e" className="field-error">{err.email}</span>}
        </div>
        <div className="field">
          <label htmlFor="ap-phone">{contact === "wechat" ? l.wechat_id : l.phone}{contact === "email" && <span className="muted">{l.optional_paren}</span>}</label>
          {contact === "wechat"
            ? <input id="ap-phone" className="input" type="text" autoComplete="off" value={phone}
                aria-invalid={!!err.phone} aria-describedby={err.phone ? "ap-phone-e" : undefined}
                onChange={(e) => { setPhone(e.target.value); if (err.phone) setErr((x) => ({ ...x, phone: phoneErr(e.target.value) })) }}
                onBlur={() => { const v = phone.trim(); setPhone(v); if (err.phone) setErr((x) => ({ ...x, phone: phoneErr(v) })) }} />
            : <PhoneInput id="ap-phone" value={phone} locale={locale} invalid={!!err.phone} describedBy={err.phone ? "ap-phone-e" : undefined}
                labels={{ country: l.phone_country, search: l.phone_search, none: l.phone_no_match }}
                onChange={(v) => { setPhone(v); if (err.phone) setErr((x) => ({ ...x, phone: phoneErr(v) })) }}
                onBlur={() => { if (err.phone) setErr((x) => ({ ...x, phone: phoneErr(phone) })) }} />}
          {err.phone && <span id="ap-phone-e" className="field-error">{err.phone}</span>}
        </div>
      </div>

      <div className="field">
        <label htmlFor="ap-contact">{l.contact_by}</label>
        <select id="ap-contact" className="select" value={contact} onChange={(e) => { const by = e.target.value as Contact; setContact(by); if (err.phone || by === "email") setErr((x) => ({ ...x, phone: phoneErr(phone, by) })) }}>
          <option value="email">{l.email}</option>
          <option value="phone">{l.phone}</option>
          <option value="whatsapp">{l.whatsapp}</option>
          <option value="wechat">{l.wechat}</option>
        </select>
      </div>

      {kind !== "enquiry" && (
        <div className="field">
          <label htmlFor="ap-date">{l.preferred_date}</label>
          <input id="ap-date" className="input" value={date} onChange={(e) => setDate(e.target.value)} />
        </div>
      )}

      <div className="field">
        <label htmlFor="ap-msg">{kind === "enquiry" ? l.question : l.message}</label>
        <textarea id="ap-msg" className="textarea" maxLength={2000} value={message} aria-invalid={!!err.message} aria-describedby={err.message ? "ap-msg-e" : undefined}
          onChange={(e) => { setMessage(e.target.value); if (err.message) setErr((x) => ({ ...x, message: messageErr(e.target.value) })) }}
          onBlur={() => { if (err.message) setErr((x) => ({ ...x, message: messageErr(message) })) }} />
        {err.message && <span id="ap-msg-e" className="field-error">{err.message}</span>}
      </div>

      {SITE_KEY && <div ref={widget} className="appt-captcha" />}

      {err.form && <p ref={formErr} tabIndex={-1} className="notice notice--alert" role="alert">{err.form}</p>}
      <button type="submit" className="btn" aria-disabled={busy || undefined}>{busy ? l.sending : kind === "enquiry" ? l.send_question : l.send}</button>
    </form>
  )
}
