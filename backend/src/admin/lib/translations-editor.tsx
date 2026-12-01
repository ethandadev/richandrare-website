import { Button, Input, Label, Text, Textarea, toast } from "@medusajs/ui"
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react"
import { useTranslation } from "react-i18next"
import { api, SITE_LOCALES } from "./api"
import { errorText } from "./access"

export type TrField = { key: string; label: string; multiline?: boolean }

type Row = { id?: string; locale_code: string; translations: Record<string, string> }

/** For a form that saves the translations from its own Save button. */
export type TranslationsHandle = { dirty: () => boolean; save: (opts?: { quiet?: boolean }) => Promise<boolean> }

/**
 * One box per language for each translatable field. English is edited in the
 * main form; an empty box here means the site shows the English text.
 * With `embedded`, the surrounding form's Save button saves these too (through the ref).
 */
export const TranslationsEditor = forwardRef<TranslationsHandle, {
  reference: string
  referenceId: string
  fields: TrField[]
  english: Record<string, string | null | undefined>
  embedded?: boolean
}>(function TranslationsEditor({ reference, referenceId, fields, english, embedded }, ref) {
  const { t } = useTranslation()
  const [rows, setRows] = useState<Record<string, Row>>({})
  const loaded = useRef("{}")
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const busy = useRef(false)

  useEffect(() => {
    let live = true
    setLoading(true)
    api<{ translations: any[] }>(`/admin/translations?reference_id=${encodeURIComponent(referenceId)}&limit=20`)
      .then(({ translations }) => {
        if (!live) return
        const next: Record<string, Row> = {}
        for (const l of SITE_LOCALES) {
          const found = translations.find((x) => x.locale_code === l.code)
          next[l.code] = { id: found?.id, locale_code: l.code, translations: { ...(found?.translations || {}) } }
        }
        loaded.current = JSON.stringify(next)
        setRows(next)
      })
      .catch((e) => toast.error(errorText(e, t)))
      .finally(() => live && setLoading(false))
    return () => {
      live = false
    }
  }, [referenceId])

  const set = (locale: string, key: string, value: string) =>
    setRows((r) => ({ ...r, [locale]: { ...r[locale], translations: { ...r[locale].translations, [key]: value } } }))

  const isDirty = () => JSON.stringify(rows) !== loaded.current

  const save = async ({ quiet = false }: { quiet?: boolean } = {}): Promise<boolean> => {
    if (busy.current) return false
    busy.current = true
    setSaving(true)
    try {
      const create: any[] = []
      const update: any[] = []
      for (const row of Object.values(rows)) {
        const clean = Object.fromEntries(Object.entries(row.translations).filter(([k]) => fields.some((f) => f.key === k)))
        if (row.id) update.push({ id: row.id, translations: clean })
        else if (Object.values(clean).some((v) => v && v.trim())) {
          create.push({ reference, reference_id: referenceId, locale_code: row.locale_code, translations: clean })
        }
      }
      await api("/admin/translations/batch", { method: "POST", json: { create, update, delete: [] } })
      if (!quiet) toast.success(t("rr.translations.saved"))
      const fresh = await api<{ translations: any[] }>(`/admin/translations?reference_id=${encodeURIComponent(referenceId)}&limit=20`)
      const next = { ...rows }
      for (const tr of fresh.translations) if (next[tr.locale_code]) next[tr.locale_code] = { ...next[tr.locale_code], id: tr.id }
      loaded.current = JSON.stringify(next)
      setRows(next)
      return true
    } catch (e: any) {
      toast.error(errorText(e, t))
      return false
    } finally {
      busy.current = false
      setSaving(false)
    }
  }

  useImperativeHandle(ref, () => ({ dirty: () => !loading && isDirty(), save }))

  if (loading) return <Text size="small" className="text-ui-fg-subtle">{t("rr.loading")}</Text>

  return (
    <div className="flex flex-col gap-y-6">
      <Text size="small" className="text-ui-fg-subtle">{t("rr.translations.help")}</Text>
      {SITE_LOCALES.map((l) => (
        <fieldset key={l.code} className="flex flex-col gap-y-3 border-t border-ui-border-base pt-4">
          <legend className="txt-compact-small-plus pr-2">{l.label}</legend>
          {fields.map((f) => {
            const value = rows[l.code]?.translations[f.key] ?? ""
            const placeholder = english[f.key] || ""
            const id = `${l.code}-${f.key}`
            return (
              <div key={f.key} className="flex flex-col gap-y-1">
                <Label htmlFor={id} size="xsmall">{f.label}</Label>
                {f.multiline ? (
                  <Textarea id={id} rows={4} value={value} placeholder={placeholder} onChange={(e) => set(l.code, f.key, e.target.value)} />
                ) : (
                  <Input id={id} size="small" value={value} placeholder={placeholder} onChange={(e) => set(l.code, f.key, e.target.value)} />
                )}
              </div>
            )
          })}
        </fieldset>
      ))}
      {embedded ? null : (
        <div className="flex justify-end">
          <Button size="small" onClick={() => save()} isLoading={saving} aria-disabled={saving}>
            {saving ? t("rr.saving") : t("rr.translations.save")}
          </Button>
        </div>
      )}
    </div>
  )
})
