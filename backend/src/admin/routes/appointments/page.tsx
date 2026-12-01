import { defineRouteConfig } from "@medusajs/admin-sdk"
import { Calendar } from "@medusajs/icons"
import { Badge, Button, Container, Heading, Select, Table, Text, Textarea, toast } from "@medusajs/ui"
import { Fragment, useCallback, useEffect, useState } from "react"
import { useTranslation } from "react-i18next"
import { api } from "../../lib/api"
import { errorText } from "../../lib/access"
import { LoadError } from "../../lib/load-error"
import { formatDateTime, siteLanguageName } from "../../lib/format"

const STATUSES = ["new", "contacted", "booked", "closed"] as const
const PAGE = 50
const COLORS: Record<string, "blue" | "orange" | "green" | "grey"> = { new: "blue", contacted: "orange", booked: "green", closed: "grey" }

const AppointmentsPage = () => {
  const { t, i18n } = useTranslation()
  const params = new URLSearchParams(window.location.search)
  const [status, setStatus] = useState(params.get("status") || "all")
  const [items, setItems] = useState<any[] | null>(null)
  const [count, setCount] = useState(0)
  const [offset, setOffset] = useState(Math.max(0, Number(params.get("offset")) || 0))
  const [error, setError] = useState<any>(null)
  const [open, setOpen] = useState<string | null>(null)
  const [notes, setNotes] = useState<Record<string, string>>({})

  const load = useCallback(() => {
    setError(null)
    const q = status === "all" ? "" : `&status=${status}`
    api<{ items: any[]; count: number }>(`/admin/appointments?limit=${PAGE}&offset=${offset}${q}`)
      .then((r) => { setItems(r.items); setCount(r.count) })
      .catch((e) => setError(e))
  }, [status, offset])
  useEffect(load, [load])

  // Boutique names by handle, so a request reads "Hong Kong boutique" rather than "hong-kong".
  const [boutiques, setBoutiques] = useState<Record<string, string>>({})
  useEffect(() => {
    api<{ items: { handle: string; name: string }[] }>(`/admin/content/boutiques?limit=200`)
      .then((r) => setBoutiques(Object.fromEntries(r.items.map((b) => [b.handle, b.name]))))
      .catch(() => {})
  }, [])

  // The filter and the page live in the address, so a refresh or a shared link opens the same list.
  const writeUrl = (next: { status?: string; offset?: number }) => {
    const u = new URL(window.location.href)
    if (next.status !== undefined) next.status === "all" ? u.searchParams.delete("status") : u.searchParams.set("status", next.status)
    if (next.offset !== undefined) next.offset ? u.searchParams.set("offset", String(next.offset)) : u.searchParams.delete("offset")
    window.history.replaceState(null, "", u)
  }
  const changeFilter = (v: string) => {
    setStatus(v)
    setOffset(0)
    writeUrl({ status: v, offset: 0 })
  }
  const goTo = (o: number) => {
    setOffset(o)
    setOpen(null)
    writeUrl({ offset: o })
  }

  // One change at a time per request: the pressed button shows it is saving and ignores repeat presses.
  const [busy, setBusy] = useState<string | null>(null)
  const update = async (id: string, body: Record<string, unknown>, which: string) => {
    if (busy) return
    setBusy(which)
    try {
      await api(`/admin/appointments/${id}`, { method: "POST", json: body })
      toast.success(t("rr.saved"))
      load()
    } catch (e: any) {
      toast.error(errorText(e, t))
    } finally {
      setBusy(null)
    }
  }

  return (
    <Container className="flex flex-col gap-y-4 p-6">
      <div className="flex items-center justify-between">
        <div>
          <Heading level="h1">{t("rr.appointments.title")}</Heading>
        </div>
        {error?.status === 403 ? null : <Select value={status} onValueChange={changeFilter}>
          <Select.Trigger className="w-40" aria-label={t("rr.status")}><Select.Value /></Select.Trigger>
          <Select.Content>
            <Select.Item value="all">{t("rr.appointments.all")}</Select.Item>
            {STATUSES.map((s) => <Select.Item key={s} value={s}>{t(`rr.appointments.s_${s}`)}</Select.Item>)}
          </Select.Content>
        </Select>}
      </div>
      {error ? (
        <LoadError error={error} onRetry={load} />
      ) : !items ? (
        <Text size="small">{t("rr.loading")}</Text>
      ) : items.length === 0 ? (
        <Text size="small" className="text-ui-fg-subtle">{status === "all" ? t("rr.appointments.empty") : t("rr.appointments.empty_filter")}</Text>
      ) : (
        <div className="rr-table"><Table>
          <Table.Header><Table.Row>
            <Table.HeaderCell>{t("rr.appointments.received")}</Table.HeaderCell>
            <Table.HeaderCell>{t("rr.appointments.who")}</Table.HeaderCell>
            <Table.HeaderCell>{t("rr.appointments.kind")}</Table.HeaderCell>
            <Table.HeaderCell>{t("rr.status")}</Table.HeaderCell>
          </Table.Row></Table.Header>
          <Table.Body>
            {items.map((a) => (
              <Fragment key={a.id}>
                <Table.Row key={a.id} className="cursor-pointer" onClick={() => setOpen(open === a.id ? null : a.id)}>
                  <Table.Cell className="tabular-nums">
                    <button
                      type="button"
                      aria-expanded={open === a.id}
                      aria-controls={`appt-${a.id}`}
                      className="txt-compact-small rounded-xs text-left text-ui-fg-subtle outline-hidden focus-visible:shadow-borders-focus"
                      onClick={(e) => { e.stopPropagation(); setOpen(open === a.id ? null : a.id) }}
                    >
                      {formatDateTime(a.created_at, i18n.language)}
                    </button>
                  </Table.Cell>
                  <Table.Cell><span className="text-ui-fg-base font-medium">{a.name}</span><br /><span className="text-ui-fg-subtle">{a.email}</span></Table.Cell>
                  <Table.Cell>{t(`rr.appointments.k_${a.kind}`)}{a.boutique_handle ? ` · ${boutiques[a.boutique_handle] || a.boutique_handle}` : ""}</Table.Cell>
                  <Table.Cell><Badge size="2xsmall" color={COLORS[a.status]}>{t(`rr.appointments.s_${a.status}`)}</Badge></Table.Cell>
                </Table.Row>
                {open === a.id ? (
                  <Table.Row key={a.id + "-d"} id={`appt-${a.id}`}>
                    <Table.Cell {...({ colSpan: 4 } as any)}>
                      <div className="flex flex-col gap-y-3 py-3">
                        <Text size="small">
                          {[
                            `${t("rr.appointments.contact_by")}: ${t(`rr.appointments.c_${a.preferred_contact}`)}`,
                            a.preferred_date ? `${t("rr.appointments.preferred")}: ${a.preferred_date}` : null,
                            siteLanguageName(a.locale) ? `${t("rr.appointments.language")}: ${siteLanguageName(a.locale)}` : null,
                          ].filter(Boolean).join(" · ")}
                        </Text>
                        {/* Reach the client in one click, by the way they asked for. */}
                        <div className="flex flex-wrap gap-x-4 gap-y-1 txt-compact-small">
                          <a className="text-ui-fg-interactive" href={`mailto:${a.email}`}>{a.email}</a>
                          {a.phone ? <a className="text-ui-fg-interactive tabular-nums" href={`tel:${String(a.phone).replace(/[^\d+]/g, "")}`}>{a.phone}</a> : null}
                          {a.phone && a.preferred_contact === "whatsapp" ? <a className="text-ui-fg-interactive" href={`https://wa.me/${String(a.phone).replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer">{t("rr.appointments.c_whatsapp")}</a> : null}
                        </div>
                        {a.product_id ? <a className="txt-compact-small text-ui-fg-interactive" href={`/app/products/${a.product_id}`}>{t("rr.appointments.piece")}</a> : null}
                        {a.message ? <Text size="small" className="whitespace-pre-wrap">{a.message}</Text> : null}
                        <Textarea rows={2} aria-label={t("rr.appointments.note")} placeholder={t("rr.appointments.note")} defaultValue={a.staff_note || ""} onChange={(e) => setNotes((n) => ({ ...n, [a.id]: e.target.value }))} />
                        <div className="flex flex-wrap gap-2">
                          <Button size="small" variant="primary" disabled={notes[a.id] === undefined || notes[a.id] === (a.staff_note || "")} isLoading={busy === `${a.id}:note`} aria-disabled={!!busy} onClick={() => update(a.id, { staff_note: notes[a.id] }, `${a.id}:note`)}>{t("rr.appointments.save_note")}</Button>
                          {STATUSES.filter((s) => s !== a.status).map((s) => (
                            <Button key={s} size="small" variant="secondary" isLoading={busy === `${a.id}:${s}`} aria-disabled={!!busy} onClick={() => update(a.id, { status: s, staff_note: notes[a.id] ?? a.staff_note }, `${a.id}:${s}`)}>{t(`rr.appointments.mark_${s}`)}</Button>
                          ))}
                        </div>
                      </div>
                    </Table.Cell>
                  </Table.Row>
                ) : null}
              </Fragment>
            ))}
          </Table.Body>
        </Table></div>
      )}
      {items && count > PAGE ? (
        <div className="flex items-center justify-between">
          <Text size="small" className="tabular-nums text-ui-fg-subtle">{offset + 1}–{Math.min(offset + PAGE, count)} / {count}</Text>
          <div className="flex gap-x-2">
            <Button size="small" variant="secondary" disabled={offset === 0} onClick={() => goTo(Math.max(0, offset - PAGE))}>{t("rr.prev")}</Button>
            <Button size="small" variant="secondary" disabled={offset + PAGE >= count} onClick={() => goTo(offset + PAGE)}>{t("rr.next")}</Button>
          </div>
        </div>
      ) : null}
    </Container>
  )
}

export const config = defineRouteConfig({ label: "rr.appointments.nav", translationNs: "translation", icon: Calendar })

export default AppointmentsPage
