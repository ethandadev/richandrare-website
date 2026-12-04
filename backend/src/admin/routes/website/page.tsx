import { defineRouteConfig } from "@medusajs/admin-sdk"
import { Window } from "@medusajs/icons"
import {
  Badge, Button, Container, Drawer, Heading, Input, Label, Select, Switch, Table, Tabs, Text, Textarea, toast, usePrompt,
} from "@medusajs/ui"
import { useCallback, useEffect, useRef, useState } from "react"
import { useTranslation } from "react-i18next"
import { api } from "../../lib/api"
import { errorText, useAccess } from "../../lib/access"
import { LoadError } from "../../lib/load-error"
import { TYPES, type FieldDef, type TypeDef } from "../../lib/content-config"
import { TranslationsEditor, type TranslationsHandle } from "../../lib/translations-editor"

type Item = Record<string, any> & { id: string }

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@.]{2,}$/
// The same rules the server applies, so staff see every problem beside its box before saving.
const URLISH = /^(https?:\/\/[^\s]+|\/(?![\/\\])[^\s]*)$/i
const PATTERNS = { slug: /^[a-z0-9-]{1,80}$/, key: /^[a-z0-9_]{1,60}$/ }

/** The value as it will be sent: trimmed, and empty optional boxes as null. */
function normalize(f: FieldDef, raw: any) {
  let v = raw
  if (typeof v === "string" && ["email", "text", "url", "image", "video"].includes(f.kind)) v = v.trim()
  // An empty optional box is saved as "no value", which the server accepts where "" would be refused.
  const emptyIsNull = f.nullable || ["url", "image", "video", "datetime", "date", "email"].includes(f.kind)
  if (emptyIsNull && v === "") v = null
  return v
}

/** An i18n key and its values when the value would be refused, else null. */
function problem(f: FieldDef, v: any): [string, Record<string, unknown>?] | null {
  if (v === null || v === undefined || v === "") return f.required ? ["rr.required_short"] : null
  if (f.kind === "email" && !EMAIL.test(v)) return ["rr.email_invalid"]
  if ((f.kind === "url" || f.kind === "image" || f.kind === "video") && !URLISH.test(v)) return ["rr.url_invalid"]
  if (f.pattern && !PATTERNS[f.pattern].test(v)) return [f.pattern === "slug" ? "rr.handle_invalid" : "rr.key_invalid"]
  if (f.kind === "number") {
    if (Number.isNaN(v)) return ["rr.number_invalid"]
    if (f.step !== "any" && !Number.isInteger(v)) return ["rr.whole_number"]
    if ((f.min !== undefined && v < f.min) || (f.max !== undefined && v > f.max)) return ["rr.range_invalid", { min: f.min, max: f.max }]
  }
  return null
}

/** A stored UTC time as the value of a datetime-local box, in the browser's own time zone. */
function toLocalInput(v: unknown): string {
  if (!v) return ""
  const d = new Date(String(v))
  if (Number.isNaN(d.getTime())) return ""
  return new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 16)
}

const VIDEO_MAX_MB = 20

function ImageField({ id, value, onChange, onBlur, invalid, video = false }: {
  id: string; value: string; onChange: (v: string) => void; onBlur: () => void; invalid: Record<string, unknown>; video?: boolean
}) {
  const { t } = useTranslation()
  const [uploading, setUploading] = useState(false)
  const upload = async (file: File) => {
    if (uploading) return
    if (video && file.size > VIDEO_MAX_MB * 1024 * 1024) { toast.error(t("rr.video_too_big", { mb: VIDEO_MAX_MB })); return }
    setUploading(true)
    try {
      const fd = new FormData()
      fd.append("files", file)
      const res = await api<{ files: { url: string }[] }>("/admin/uploads", { method: "POST", body: fd })
      onChange(res.files[0].url)
    } catch (e: any) {
      toast.error(errorText(e, t))
    } finally {
      setUploading(false)
    }
  }
  return (
    <div className="flex flex-col gap-y-2">
      {/* The whole picture, uncropped, so staff see what they are publishing (phone pictures are portrait). */}
      {value && video ? <video src={value} muted loop playsInline controls preload="metadata" className="max-h-56 w-full rounded-md bg-ui-bg-component object-contain" /> : null}
      {value && !video ? <img src={value} alt="" className="max-h-56 w-full rounded-md bg-ui-bg-component object-contain" /> : null}
      <Input id={id} {...invalid} onBlur={onBlur} size="small" type="url" inputMode="url" value={value} onChange={(e) => onChange(e.target.value)} placeholder="https://" />
      <label className="self-start cursor-pointer rounded-md has-[:focus-visible]:shadow-borders-focus">
        <input type="file" accept={video ? "video/mp4,video/webm" : "image/jpeg,image/png,image/webp"} className="sr-only" disabled={uploading}
          onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
        <span className="txt-compact-small-plus inline-flex items-center rounded-md bg-ui-button-neutral px-2 py-1 text-ui-fg-base shadow-buttons-neutral">
          {uploading ? t("rr.uploading") : t(video ? "rr.upload_video" : "rr.upload_image")}
        </span>
      </label>
    </div>
  )
}

function FieldInput({ def, value, error, onChange, onBlur }: {
  def: FieldDef; value: any; error?: string; onChange: (v: any) => void; onBlur: () => void
}) {
  const { t } = useTranslation()
  const id = `f-${def.key}`
  const label = t(`rr.fields.${def.label}`)
  const inv = error ? { "aria-invalid": true as const, "aria-describedby": `${id}-e` } : {}
  const hint = def.hint ? <Text size="xsmall" className="text-ui-fg-subtle">{t(`rr.hints.${def.hint}`)}</Text> : null
  if (def.kind === "bool") {
    return (
      <div className="flex items-center justify-between gap-x-4">
        <div><Label htmlFor={id} size="small">{label}</Label>{hint}</div>
        <Switch id={id} checked={!!value} onCheckedChange={onChange} />
      </div>
    )
  }
  let control
  switch (def.kind) {
    case "textarea":
    case "markdown":
      control = <Textarea id={id} {...inv} onBlur={onBlur} rows={def.kind === "markdown" ? 16 : 4} value={value ?? ""} onChange={(e) => onChange(e.target.value)} className={def.kind === "markdown" ? "font-mono" : ""} />
      break
    case "image":
      control = <ImageField id={id} value={value ?? ""} onChange={onChange} onBlur={onBlur} invalid={inv} />
      break
    case "video":
      control = <ImageField id={id} value={value ?? ""} onChange={onChange} onBlur={onBlur} invalid={inv} video />
      break
    case "number":
      control = def.nullable
        ? <Input id={id} {...inv} onBlur={onBlur} size="small" type="number" step={def.step ?? "1"} value={value ?? ""} onChange={(e) => onChange(e.target.value === "" ? null : Number(e.target.value))} />
        : <Input id={id} {...inv} onBlur={onBlur} size="small" type="number" step={def.step ?? "1"} value={value ?? 0} onChange={(e) => onChange(Number(e.target.value))} />
      break
    case "datetime":
      // Shown and typed in local time, stored in UTC.
      control = <Input id={id} {...inv} onBlur={onBlur} size="small" type="datetime-local" value={toLocalInput(value)} onChange={(e) => onChange(e.target.value ? new Date(e.target.value).toISOString() : null)} />
      break
    case "date":
      control = <Input id={id} {...inv} onBlur={onBlur} size="small" type="date" value={value ? String(value).slice(0, 10) : ""} onChange={(e) => onChange(e.target.value ? `${e.target.value}T00:00:00.000Z` : null)} />
      break
    case "email":
      control = <Input id={id} {...inv} onBlur={onBlur} size="small" type="email" inputMode="email" autoComplete="off" value={value ?? ""} onChange={(e) => onChange(e.target.value)} />
      break
    case "select":
      control = (
        <Select value={value ?? def.options?.[0]?.value} onValueChange={onChange}>
          <Select.Trigger id={id}><Select.Value /></Select.Trigger>
          <Select.Content>
            {def.options!.map((o) => <Select.Item key={o.value} value={o.value}>{t(`rr.fields.${o.label}`)}</Select.Item>)}
          </Select.Content>
        </Select>
      )
      break
    default:
      control = <Input id={id} {...inv} onBlur={onBlur} size="small" value={value ?? ""} onChange={(e) => onChange(e.target.value)}
        {...(def.kind === "url" ? { type: "url", inputMode: "url" as const } : {})} />
  }
  return (
    <div className="flex flex-col gap-y-1">
      <Label htmlFor={id} size="small">{label}{def.required ? " *" : ""}</Label>
      {control}
      {error ? <Text id={`${id}-e`} size="xsmall" className="text-ui-fg-error">{error}</Text> : null}
      {hint}
    </div>
  )
}

function Editor({ type, item, title, readOnly, onClose, onSaved }: {
  type: TypeDef; item: Item | null; title?: string; readOnly: boolean; onClose: () => void; onSaved: () => void
}) {
  const { t } = useTranslation()
  const [draft, setDraft] = useState<Record<string, any>>(() => {
    if (item) return { ...item }
    const d: Record<string, any> = {}
    for (const f of type.fields) d[f.key] = f.kind === "bool" ? f.key !== "is_placeholder" : f.kind === "number" ? (f.nullable ? null : 0) : f.kind === "select" ? f.options![0].value : ""
    return d
  })
  const [saving, setSaving] = useState(false)
  const [removing, setRemoving] = useState(false)
  const [tab, setTab] = useState("en")
  const [errors, setErrors] = useState<Record<string, string>>({})
  const busy = useRef(false)
  const tr = useRef<TranslationsHandle>(null)
  const saved = useRef(JSON.stringify(draft))
  const prompt = usePrompt()
  const trFields = type.fields.filter((f) => f.translatable).map((f) => ({ key: f.key, label: t(`rr.fields.${f.label}`), multiline: f.kind !== "text" }))

  const shown = type.fields.filter((f) => !f.hidden && !(f.createOnly && item))
  /** Marks each refused box and moves to the first one. True when there was anything to show. */
  const showProblems = (found: Record<string, string>) => {
    setErrors(found)
    const first = shown.find((f) => found[f.key])
    if (!first) return false
    setTab("en")
    window.setTimeout(() => document.getElementById(`f-${first.key}`)?.focus(), 0)
    return true
  }
  /** Leaving a box checks its format. An empty required box is only flagged on Save, or once it already shows an error. */
  const recheck = (f: FieldDef, raw: any, onBlur: boolean) => {
    const p = problem(f, normalize(f, raw))
    setErrors((cur) => {
      if (!cur[f.key] && (!onBlur || !p || p[0] === "rr.required_short")) return cur
      const next = { ...cur }
      if (p) next[f.key] = t(p[0], p[1] ?? {}); else delete next[f.key]
      return next
    })
  }

  const save = async (e?: React.FormEvent) => {
    e?.preventDefault()
    if (busy.current) return
    busy.current = true
    setSaving(true)
    try {
      const body: Record<string, any> = {}
      const found: Record<string, string> = {}
      for (const f of shown) {
        const v = normalize(f, draft[f.key])
        const p = problem(f, v)
        if (p) found[f.key] = t(p[0], p[1] ?? {})
        if (v !== undefined) body[f.key] = v
      }
      for (const f of type.fields) if (!(f.key in body) && draft[f.key] !== undefined && !(item && f.createOnly)) body[f.key] = normalize(f, draft[f.key])
      if (showProblems(found)) return
      const path = item ? `/admin/content/${type.key}/${item.id}` : `/admin/content/${type.key}`
      await api(path, { method: "POST", json: body })
      saved.current = JSON.stringify(draft)
      // One Save covers both tabs: other-language edits are kept while switching and saved here too.
      if (tr.current?.dirty() && !(await tr.current.save({ quiet: true }))) return
      toast.success(t("rr.saved"))
      onSaved()
      if (!item) onClose()
    } catch (err: any) {
      // The server refused particular boxes: mark them, in the staff member's language, instead of its raw text.
      const refused: { key: string; code: string; max?: number }[] = err.data?.fields ?? []
      const marked = Object.fromEntries(
        refused.filter((r) => shown.some((f) => f.key === r.key))
          .map((r) => [r.key, r.code === "too_big" && r.max ? t("rr.too_long", { max: r.max }) : t("rr.invalid_value")])
      )
      if (!showProblems(marked)) toast.error(err.status === 400 ? t("rr.invalid_value") : errorText(err, t))
    } finally {
      busy.current = false
      setSaving(false)
    }
  }

  // Hold-to-confirm delete: the button must be held for 1.2 s.
  const holdTimer = useRef<number | null>(null)
  const [holding, setHolding] = useState(false)
  const startHold = () => {
    if (!item || removing) return
    setHolding(true)
    holdTimer.current = window.setTimeout(async () => {
      setHolding(false)
      setRemoving(true)
      try {
        await api(`/admin/content/${type.key}/${item.id}`, { method: "DELETE" })
        toast.success(t("rr.deleted"))
        onSaved()
        onClose()
      } catch (err: any) {
        toast.error(errorText(err, t))
      } finally {
        setRemoving(false)
      }
    }, 1200)
  }
  const cancelHold = () => {
    if (holdTimer.current) window.clearTimeout(holdTimer.current)
    setHolding(false)
  }

  /** Closing with unsaved edits asks first, as Medusa's own drawers do. */
  const requestClose = async () => {
    const dirty = JSON.stringify(draft) !== saved.current || !!tr.current?.dirty()
    if (dirty) {
      const leave = await prompt({
        title: t("rr.unsaved_title"),
        description: t("rr.unsaved_text"),
        confirmText: t("rr.unsaved_leave"),
        cancelText: t("rr.unsaved_stay"),
        variant: "confirmation",
      })
      if (!leave) return
    }
    onClose()
  }

  return (
    <Drawer open onOpenChange={(o) => { if (!o) void requestClose() }}>
      <Drawer.Content className="max-w-xl">
        <Drawer.Header><Drawer.Title>{readOnly ? "" : item ? `${t("rr.edit")}: ` : `${t("rr.add")}: `}{(item && title) || t(`rr.types.${type.key}`)}</Drawer.Title></Drawer.Header>
        <Drawer.Body className="overflow-y-auto">
          <Tabs value={tab} onValueChange={setTab}>
            <Tabs.List>
              <Tabs.Trigger value="en">{t("rr.english")}</Tabs.Trigger>
              {item && trFields.length && !readOnly ? <Tabs.Trigger value="tr">{t("rr.other_languages")}</Tabs.Trigger> : null}
            </Tabs.List>
            <Tabs.Content value="en" forceMount className="pt-4 data-[state=inactive]:hidden">
              {readOnly ? <Text size="small" className="text-ui-fg-subtle mb-4">{t("rr.read_only")}</Text> : null}
              <form id="content-form" onSubmit={save}>
                <fieldset disabled={readOnly} className="rr-readonly flex flex-col gap-y-4 text-ui-fg-base">
                {shown.map((f, i) => {
                  const input = (d: FieldDef) => (
                    <FieldInput key={d.key} def={d} value={draft[d.key]} error={errors[d.key]}
                      onChange={(v) => { setDraft((x) => ({ ...x, [d.key]: v })); recheck(d, v, false) }}
                      onBlur={() => recheck(d, draft[d.key], true)} />
                  )
                  if (!f.row) return input(f)
                  // A row of fields (latitude and longitude) is drawn once, from its first field.
                  if (shown[i - 1]?.row === f.row) return null
                  const row = shown.filter((d) => d.row === f.row)
                  return (
                    <div key={f.row} className="flex flex-col gap-y-1">
                      <div className="grid grid-cols-2 gap-x-4">{row.map(input)}</div>
                      {f.rowHint ? <Text size="xsmall" className="text-ui-fg-subtle">{t(`rr.hints.${f.rowHint}`)}</Text> : null}
                    </div>
                  )
                })}
                </fieldset>
              </form>
              {!item && trFields.length ? <Text size="small" className="text-ui-fg-subtle mt-4">{t("rr.translations.after_save")}</Text> : null}
            </Tabs.Content>
            {item && !readOnly ? (
              <Tabs.Content value="tr" forceMount className="pt-4 data-[state=inactive]:hidden">
                <TranslationsEditor ref={tr} embedded reference={type.entity} referenceId={item.id} fields={trFields} english={draft} />
              </Tabs.Content>
            ) : null}
          </Tabs>
        </Drawer.Body>
        <Drawer.Footer className="flex items-center justify-between">
          {item && !readOnly ? (
            <button type="button" onPointerDown={startHold} onPointerUp={cancelHold} onPointerLeave={cancelHold}
              onKeyDown={(e) => (e.key === " " || e.key === "Enter") && !e.repeat && startHold()} onKeyUp={cancelHold}
              className="rr-hold txt-compact-small-plus text-ui-fg-error rounded-md border border-ui-border-base h-7 inline-flex items-center px-2 relative overflow-hidden outline-hidden focus-visible:shadow-borders-focus"
              aria-label={t("rr.hold_to_delete")}>
              <span aria-hidden className="absolute inset-y-0 left-0 bg-ui-bg-highlight" style={{ width: holding ? "100%" : "0%", transition: holding ? "width 1.2s linear" : "none" }} />
              <span className="relative">{removing ? t("rr.deleting") : t("rr.hold_to_delete")}</span>
            </button>
          ) : <span />}
          <div className="flex gap-x-2">
            <Button variant="secondary" size="small" type="button" onClick={() => void requestClose()}>{t("rr.close")}</Button>
            {readOnly ? null : <Button size="small" type="button" onClick={() => save()} isLoading={saving} aria-disabled={saving}>{saving ? t("rr.saving") : t("rr.save")}</Button>}
          </div>
        </Drawer.Footer>
      </Drawer.Content>
    </Drawer>
  )
}

function TypeList({ type }: { type: TypeDef }) {
  const { t } = useTranslation()
  const [items, setItems] = useState<Item[] | null>(null)
  const [error, setError] = useState<any>(null)
  const access = useAccess()
  const readOnly = access ? !access.content_edit : false
  const [editing, setEditing] = useState<Item | null | "new">(null)
  // Closing the drawer puts focus back on the row (or Add) that opened it, so keyboard users keep their place.
  const returnTo = useRef<HTMLElement | null>(null)
  const open = (it: Item | "new", from: HTMLElement | null) => {
    returnTo.current = from
    setEditing(it)
  }
  const close = () => {
    setEditing(null)
    // After the drawer's own focus handling, which would otherwise leave focus on the page body.
    window.setTimeout(() => { if (returnTo.current?.isConnected) returnTo.current.focus() }, 60)
  }
  const load = useCallback(() => {
    setError(null)
    api<{ items: Item[] }>(`/admin/content/${type.key}?limit=200`).then((r) => setItems(r.items)).catch((e) => setError(e))
  }, [type.key])
  useEffect(load, [load])
  const [collectionTitles, setCollectionTitles] = useState<Record<string, string>>({})
  useEffect(() => {
    if (!type.collectionTitleFrom) return
    api<{ collections: { handle: string; title: string }[] }>("/admin/collections?limit=200&fields=handle,title")
      .then((r) => setCollectionTitles(Object.fromEntries(r.collections.map((c) => [c.handle, c.title]))))
      .catch(() => {})
  }, [type.collectionTitleFrom])
  const rowTitle = (it: Item) => {
    const v = String(it[type.titleKey] ?? "")
    return type.collectionTitleFrom ? collectionTitles[it[type.collectionTitleFrom]] || v : v
  }
  const rowDetails = (it: Item) => {
    if (!type.subtitleKey) return ""
    const v = it[type.subtitleKey]
    const opt = type.fields.find((f) => f.key === type.subtitleKey)?.options?.find((o) => o.value === v)
    return opt ? t(`rr.fields.${opt.label}`) : String(v ?? "")
  }

  return (
    <div className="flex flex-col gap-y-4 pt-4">
      {readOnly ? (
        <Text size="small" className="text-ui-fg-subtle">{t("rr.read_only")}</Text>
      ) : (
        <div className="flex items-center justify-between">
          <Button size="small" variant="secondary" aria-haspopup="dialog" onClick={(e) => open("new", e.currentTarget)}>{t("rr.add")}</Button>
        </div>
      )}
      {error ? (
        <LoadError error={error} onRetry={load} />
      ) : !items ? (
        <Text size="small">{t("rr.loading")}</Text>
      ) : items.length === 0 ? (
        <Text size="small" className="text-ui-fg-subtle">{t("rr.empty")}</Text>
      ) : (
        <div className="rr-table"><Table>
          <Table.Header><Table.Row>
            <Table.HeaderCell>{t("rr.fields.title")}</Table.HeaderCell>
            <Table.HeaderCell>{t("rr.details")}</Table.HeaderCell>
            <Table.HeaderCell>{t("rr.status")}</Table.HeaderCell>
          </Table.Row></Table.Header>
          <Table.Body>
            {items.map((it) => (
              <Table.Row key={it.id} className="cursor-pointer" onClick={(e) => open(it, e.currentTarget.querySelector("button"))}>
                <Table.Cell>
                  <button type="button" aria-haspopup="dialog"
                    className="txt-compact-small rounded-xs text-left text-ui-fg-base outline-hidden focus-visible:shadow-borders-focus"
                    onClick={(e) => { e.stopPropagation(); open(it, e.currentTarget) }}>
                    {rowTitle(it) || t("rr.untitled")}
                  </button>
                </Table.Cell>
                <Table.Cell className="max-w-[320px] truncate">{rowDetails(it)}</Table.Cell>
                <Table.Cell>
                  <div className="flex gap-x-1">
                    {type.alwaysLive ? <Badge size="2xsmall" color="green">{t("rr.live")}</Badge> : null}
                    {"is_active" in it ? <Badge size="2xsmall" color={it.is_active ? "green" : "grey"}>{t(it.is_active ? "rr.live" : "rr.hidden")}</Badge> : null}
                    {"is_published" in it ? <Badge size="2xsmall" color={it.is_published ? "green" : "grey"}>{t(it.is_published ? "rr.live" : "rr.hidden")}</Badge> : null}
                    {it.needs_review ? <Badge size="2xsmall" color="orange">{t("rr.needs_review")}</Badge> : null}
                    {it.is_placeholder ? <Badge size="2xsmall" color="orange">{t("rr.placeholder")}</Badge> : null}
                  </div>
                </Table.Cell>
              </Table.Row>
            ))}
          </Table.Body>
        </Table></div>
      )}
      {editing ? <Editor type={type} readOnly={readOnly} item={editing === "new" ? null : editing} title={editing === "new" ? undefined : rowTitle(editing)} onClose={close} onSaved={load} /> : null}
    </div>
  )
}

const WebsitePage = () => {
  const { t } = useTranslation()
  const initial = new URLSearchParams(window.location.search).get("tab") || TYPES[0].key
  const [tab, setTab] = useState(initial)
  const change = (v: string) => {
    setTab(v)
    const u = new URL(window.location.href)
    u.searchParams.set("tab", v)
    window.history.replaceState(null, "", u)
  }
  return (
    <Container className="flex flex-col gap-y-2 p-6">
      <Heading level="h1">{t("rr.website.title")}</Heading>
      <Tabs value={tab} onValueChange={change}>
        <Tabs.List className="rr-tabs">
          {TYPES.map((ty) => <Tabs.Trigger key={ty.key} value={ty.key}>{t(`rr.types.${ty.key}`)}</Tabs.Trigger>)}
        </Tabs.List>
        {TYPES.map((ty) => <Tabs.Content key={ty.key} value={ty.key}><TypeList type={ty} /></Tabs.Content>)}
      </Tabs>
    </Container>
  )
}

export const config = defineRouteConfig({ label: "rr.website.nav", translationNs: "translation", icon: Window })

export default WebsitePage
