import { defineRouteConfig } from "@medusajs/admin-sdk"
import { Window } from "@medusajs/icons"
import {
  Badge, Button, Container, Drawer, Heading, Input, Label, Select, Switch, Table, Tabs, Text, Textarea, toast,
} from "@medusajs/ui"
import { useCallback, useEffect, useRef, useState } from "react"
import { useTranslation } from "react-i18next"
import { api } from "../../lib/api"
import { TYPES, type FieldDef, type TypeDef } from "../../lib/content-config"
import { TranslationsEditor } from "../../lib/translations-editor"

type Item = Record<string, any> & { id: string }

function ImageField({ id, value, onChange }: { id: string; value: string; onChange: (v: string) => void }) {
  const { t } = useTranslation()
  const [uploading, setUploading] = useState(false)
  const upload = async (file: File) => {
    if (uploading) return
    setUploading(true)
    try {
      const fd = new FormData()
      fd.append("files", file)
      const res = await api<{ files: { url: string }[] }>("/admin/uploads", { method: "POST", body: fd })
      onChange(res.files[0].url)
    } catch (e: any) {
      toast.error(e.message)
    } finally {
      setUploading(false)
    }
  }
  return (
    <div className="flex flex-col gap-y-2">
      {value ? <img src={value} alt="" className="h-32 w-full rounded-md object-cover" style={{ aspectRatio: "16 / 9" }} /> : null}
      <Input id={id} size="small" value={value} onChange={(e) => onChange(e.target.value)} placeholder="https://" />
      <label className="txt-compact-small text-ui-fg-interactive cursor-pointer">
        <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" disabled={uploading}
          onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
        {uploading ? t("rr.uploading") : t("rr.upload_image")}
      </label>
    </div>
  )
}

function FieldInput({ def, value, onChange }: { def: FieldDef; value: any; onChange: (v: any) => void }) {
  const { t } = useTranslation()
  const id = `f-${def.key}`
  const label = t(`rr.fields.${def.label}`)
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
      control = <Textarea id={id} rows={def.kind === "markdown" ? 16 : 4} value={value ?? ""} onChange={(e) => onChange(e.target.value)} className={def.kind === "markdown" ? "font-mono" : ""} />
      break
    case "image":
      control = <ImageField id={id} value={value ?? ""} onChange={onChange} />
      break
    case "number":
      control = def.nullable
        ? <Input id={id} size="small" type="number" step={def.step ?? "1"} value={value ?? ""} onChange={(e) => onChange(e.target.value === "" ? null : Number(e.target.value))} />
        : <Input id={id} size="small" type="number" step={def.step ?? "1"} value={value ?? 0} onChange={(e) => onChange(Number(e.target.value))} />
      break
    case "datetime":
      control = <Input id={id} size="small" type="datetime-local" value={value ? String(value).slice(0, 16) : ""} onChange={(e) => onChange(e.target.value ? new Date(e.target.value).toISOString() : null)} />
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
      control = <Input id={id} size="small" value={value ?? ""} onChange={(e) => onChange(e.target.value)} />
  }
  return (
    <div className="flex flex-col gap-y-1">
      <Label htmlFor={id} size="small">{label}{def.required ? " *" : ""}</Label>
      {control}
      {hint}
    </div>
  )
}

function Editor({ type, item, title, onClose, onSaved }: { type: TypeDef; item: Item | null; title?: string; onClose: () => void; onSaved: () => void }) {
  const { t } = useTranslation()
  const [draft, setDraft] = useState<Record<string, any>>(() => {
    if (item) return { ...item }
    const d: Record<string, any> = {}
    for (const f of type.fields) d[f.key] = f.kind === "bool" ? f.key !== "is_placeholder" : f.kind === "number" ? (f.nullable ? null : 0) : f.kind === "select" ? f.options![0].value : ""
    return d
  })
  const [saving, setSaving] = useState(false)
  const [removing, setRemoving] = useState(false)
  const busy = useRef(false)
  const trFields = type.fields.filter((f) => f.translatable).map((f) => ({ key: f.key, label: t(`rr.fields.${f.label}`), multiline: f.kind !== "text" }))

  const save = async (e?: React.FormEvent) => {
    e?.preventDefault()
    if (busy.current) return
    busy.current = true
    setSaving(true)
    try {
      const body: Record<string, any> = {}
      for (const f of type.fields) {
        let v = draft[f.key]
        if ((f.kind === "url" || f.kind === "image" || f.kind === "datetime") && v === "") v = null
        if (f.required && (v === null || v === "")) throw new Error(t("rr.required", { field: t(`rr.fields.${f.label}`) }))
        if (v !== undefined) body[f.key] = v
      }
      const path = item ? `/admin/content/${type.key}/${item.id}` : `/admin/content/${type.key}`
      await api(path, { method: "POST", json: body })
      toast.success(t("rr.saved"))
      onSaved()
      if (!item) onClose()
    } catch (err: any) {
      toast.error(err.message)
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
        toast.error(err.message)
      } finally {
        setRemoving(false)
      }
    }, 1200)
  }
  const cancelHold = () => {
    if (holdTimer.current) window.clearTimeout(holdTimer.current)
    setHolding(false)
  }

  return (
    <Drawer open onOpenChange={(o) => !o && onClose()}>
      <Drawer.Content className="max-w-xl">
        <Drawer.Header><Drawer.Title>{item ? t("rr.edit") : t("rr.add")}: {(item && title) || t(`rr.types.${type.key}`)}</Drawer.Title></Drawer.Header>
        <Drawer.Body className="overflow-y-auto">
          <Tabs defaultValue="en">
            <Tabs.List>
              <Tabs.Trigger value="en">{t("rr.english")}</Tabs.Trigger>
              {item && trFields.length ? <Tabs.Trigger value="tr">{t("rr.other_languages")}</Tabs.Trigger> : null}
            </Tabs.List>
            <Tabs.Content value="en" className="pt-4">
              <form id="content-form" onSubmit={save} className="flex flex-col gap-y-4">
                {type.fields.filter((f) => !f.hidden && !(f.createOnly && item)).map((f) => (
                  <FieldInput key={f.key} def={f} value={draft[f.key]} onChange={(v) => setDraft((d) => ({ ...d, [f.key]: v }))} />
                ))}
              </form>
              {!item && trFields.length ? <Text size="small" className="text-ui-fg-subtle mt-4">{t("rr.translations.after_save")}</Text> : null}
            </Tabs.Content>
            {item ? (
              <Tabs.Content value="tr" className="pt-4">
                <TranslationsEditor reference={type.entity} referenceId={item.id} fields={trFields} english={draft} />
              </Tabs.Content>
            ) : null}
          </Tabs>
        </Drawer.Body>
        <Drawer.Footer className="flex items-center justify-between">
          {item ? (
            <button type="button" onPointerDown={startHold} onPointerUp={cancelHold} onPointerLeave={cancelHold}
              onKeyDown={(e) => (e.key === " " || e.key === "Enter") && !e.repeat && startHold()} onKeyUp={cancelHold}
              className="rr-hold txt-compact-small-plus text-ui-fg-error rounded-md border border-ui-border-base px-3 py-1.5 relative overflow-hidden"
              aria-label={t("rr.hold_to_delete")}>
              <span aria-hidden className="absolute inset-y-0 left-0 bg-ui-bg-highlight" style={{ width: holding ? "100%" : "0%", transition: holding ? "width 1.2s linear" : "none" }} />
              <span className="relative">{removing ? t("rr.deleting") : t("rr.hold_to_delete")}</span>
            </button>
          ) : <span />}
          <div className="flex gap-x-2">
            <Drawer.Close asChild><Button variant="secondary" size="small">{t("rr.close")}</Button></Drawer.Close>
            <Button size="small" type="submit" form="content-form" isLoading={saving} aria-disabled={saving}>{saving ? t("rr.saving") : t("rr.save")}</Button>
          </div>
        </Drawer.Footer>
      </Drawer.Content>
    </Drawer>
  )
}

function TypeList({ type }: { type: TypeDef }) {
  const { t } = useTranslation()
  const [items, setItems] = useState<Item[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [editing, setEditing] = useState<Item | null | "new">(null)
  const load = useCallback(() => {
    setError(null)
    api<{ items: Item[] }>(`/admin/content/${type.key}?limit=200`).then((r) => setItems(r.items)).catch((e) => setError(e.message))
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
      <div className="flex items-center justify-between">
        <Button size="small" variant="secondary" onClick={() => setEditing("new")}>{t("rr.add")}</Button>
      </div>
      {error ? (
        <div className="flex items-center gap-x-3"><Text className="text-ui-fg-error">{error}</Text><Button size="small" variant="secondary" onClick={load}>{t("rr.retry")}</Button></div>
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
              <Table.Row key={it.id} className="cursor-pointer" onClick={() => setEditing(it)}>
                <Table.Cell>{rowTitle(it)}</Table.Cell>
                <Table.Cell className="max-w-[320px] truncate">{rowDetails(it)}</Table.Cell>
                <Table.Cell>
                  <div className="flex gap-x-1">
                    {type.alwaysLive ? <Badge size="2xsmall" color="green">{t("rr.live")}</Badge> : null}
                    {"is_active" in it ? <Badge size="2xsmall" color={it.is_active ? "green" : "grey"}>{t(it.is_active ? "rr.live" : "rr.hidden")}</Badge> : null}
                    {"is_published" in it ? <Badge size="2xsmall" color={it.is_published ? "green" : "grey"}>{t(it.is_published ? "rr.live" : "rr.hidden")}</Badge> : null}
                    {it.is_placeholder ? <Badge size="2xsmall" color="orange">{t("rr.placeholder")}</Badge> : null}
                  </div>
                </Table.Cell>
              </Table.Row>
            ))}
          </Table.Body>
        </Table></div>
      )}
      {editing ? <Editor type={type} item={editing === "new" ? null : editing} title={editing === "new" ? undefined : rowTitle(editing)} onClose={() => setEditing(null)} onSaved={load} /> : null}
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
        <Tabs.List>
          {TYPES.map((ty) => <Tabs.Trigger key={ty.key} value={ty.key}>{t(`rr.types.${ty.key}`)}</Tabs.Trigger>)}
        </Tabs.List>
        {TYPES.map((ty) => <Tabs.Content key={ty.key} value={ty.key}><TypeList type={ty} /></Tabs.Content>)}
      </Tabs>
    </Container>
  )
}

export const config = defineRouteConfig({ label: "rr.website.nav", translationNs: "translation", icon: Window })

export default WebsitePage
