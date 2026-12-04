import { defineWidgetConfig } from "@medusajs/admin-sdk"
import type { DetailWidgetProps, AdminProduct } from "@medusajs/framework/types"
import { Badge, Button, Container, Heading, Input, Label, Select, Switch, Tabs, Text, Textarea, toast } from "@medusajs/ui"
import { useEffect, useRef, useState } from "react"
import { useTranslation } from "react-i18next"
import { errorText } from "../lib/access"
import { api } from "../lib/api"
import { formatDateTime } from "../lib/format"
import { TranslationsEditor } from "../lib/translations-editor"

type Piece = Record<string, any>

const EMPTY: Piece = {
  item_number: "", family: "rich", metal: "", stones: "", stone_details: "", certificate: "", dimensions: "", care: "", gold_weight_g: null,
  lead_time_min_weeks: 3, lead_time_max_weeks: 4, price_on_request: false, contains_antique: false,
  appointment_only: false, photos_are_placeholders: false, model_3d_url: "",
}

/** Jewellery facts on every product page in the admin: metal, stones, lead time, 3D sign-off. */
const PieceDetailsWidget = ({ data: product }: DetailWidgetProps<AdminProduct>) => {
  const { t, i18n } = useTranslation()
  const [piece, setPiece] = useState<Piece | null>(null)
  const [draft, setDraft] = useState<Piece>(EMPTY)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const busy = useRef(false)

  const load = () => {
    setError(null)
    api<{ piece: Piece | null }>(`/admin/pieces/${product.id}`)
      .then(({ piece }) => {
        setPiece(piece)
        setDraft({ ...EMPTY, ...(piece || {}) })
      })
      .catch((e) => setError(e.message))
  }
  useEffect(load, [product.id])

  const set = (k: string, v: any) => setDraft((d) => ({ ...d, [k]: v }))

  const save = async (e?: React.FormEvent, extra: Record<string, unknown> = {}) => {
    e?.preventDefault()
    if (busy.current) return
    busy.current = true
    setSaving(true)
    try {
      const body: Record<string, unknown> = {
        item_number: draft.item_number || null,
        family: draft.family,
        metal: draft.metal || null,
        stones: draft.stones || null,
        stone_details: draft.stone_details || null,
        certificate: draft.certificate || null,
        dimensions: draft.dimensions || null,
        care: draft.care || null,
        gold_weight_g: draft.gold_weight_g === "" || draft.gold_weight_g === null ? null : Number(draft.gold_weight_g),
        lead_time_min_weeks: Number(draft.lead_time_min_weeks),
        lead_time_max_weeks: Number(draft.lead_time_max_weeks),
        price_on_request: !!draft.price_on_request,
        contains_antique: !!draft.contains_antique,
        appointment_only: !!draft.appointment_only,
        photos_are_placeholders: !!draft.photos_are_placeholders,
        model_3d_url: draft.model_3d_url || null,
      }
      // Only what changed is sent: a content editor may not touch price on request, so sending it
      // unchanged would refuse every save of metal or care notes.
      if (piece) {
        for (const k of Object.keys(body)) if ((body[k] ?? null) === (piece[k] ?? null)) delete body[k]
      } else if (!body.model_3d_url) delete body.model_3d_url
      Object.assign(body, extra)
      const res = await api<{ piece: Piece }>(`/admin/pieces/${product.id}`, { method: "POST", json: body })
      setPiece(res.piece)
      setDraft({ ...EMPTY, ...res.piece })
      toast.success(t("rr.saved"))
    } catch (err: any) {
      toast.error(errorText(err, t))
    } finally {
      busy.current = false
      setSaving(false)
    }
  }

  if (error) {
    return (
      <Container className="flex items-center gap-x-3 p-6">
        <Text className="text-ui-fg-error">{error}</Text>
        <Button size="small" variant="secondary" onClick={load}>{t("rr.retry")}</Button>
      </Container>
    )
  }

  const text = (k: string, multiline = false) => (
    <div className="flex flex-col gap-y-1">
      <Label htmlFor={`p-${k}`} size="small">{t(`rr.piece.${k}`)}</Label>
      {multiline
        ? <Textarea id={`p-${k}`} rows={3} value={draft[k] ?? ""} onChange={(e) => set(k, e.target.value)} />
        : <Input id={`p-${k}`} size="small" value={draft[k] ?? ""} onChange={(e) => set(k, e.target.value)} />}
    </div>
  )
  // Sign-off is for the link as saved, so it waits until the field matches it.
  const linkSaved = (draft.model_3d_url || "") === (piece?.model_3d_url || "")
  const toggle = (k: string) => (
    <div className="flex items-center justify-between gap-x-4">
      <div>
        <Label htmlFor={`p-${k}`} size="small">{t(`rr.piece.${k}`)}</Label>
        <Text size="xsmall" className="text-ui-fg-subtle">{t(`rr.piece.${k}_hint`)}</Text>
      </div>
      <Switch id={`p-${k}`} checked={!!draft[k]} onCheckedChange={(v) => set(k, v)} />
    </div>
  )

  return (
    <Container className="divide-y p-0">
      <div className="flex items-center justify-between px-6 py-4">
        <Heading level="h2">{t("rr.piece.title")}</Heading>
        {draft.photos_are_placeholders ? <Badge size="2xsmall" color="orange">{t("rr.piece.placeholder_photos")}</Badge> : null}
      </div>
      <div className="px-6 py-4">
        {!piece && <Text size="small" className="text-ui-fg-subtle mb-4">{t("rr.piece.none_yet")}</Text>}
        <Tabs defaultValue="facts">
          <Tabs.List>
            <Tabs.Trigger value="facts">{t("rr.piece.tab_details")}</Tabs.Trigger>
            {piece ? <Tabs.Trigger value="tr">{t("rr.other_languages")}</Tabs.Trigger> : null}
            <Tabs.Trigger value="3d">{t("rr.piece.tab_3d")}</Tabs.Trigger>
          </Tabs.List>
          <Tabs.Content value="facts" forceMount className="data-[state=inactive]:hidden pt-4">
            <form onSubmit={save} className="flex flex-col gap-y-4">
              <div className="grid grid-cols-2 gap-4">
                {text("item_number")}
                <div className="flex flex-col gap-y-1">
                  <Label htmlFor="p-family" size="small">{t("rr.piece.family")}</Label>
                  <Select value={draft.family} onValueChange={(v) => set("family", v)}>
                    <Select.Trigger id="p-family"><Select.Value /></Select.Trigger>
                    <Select.Content>
                      <Select.Item value="rich">{t("rr.fields.family_rich")}</Select.Item>
                      <Select.Item value="rare">{t("rr.fields.family_rare")}</Select.Item>
                    </Select.Content>
                  </Select>
                </div>
              </div>
              {text("metal")}
              {text("stones", true)}
              {text("stone_details", true)}
              {text("certificate")}
              {text("dimensions")}
              <div className="flex flex-col gap-y-1">
                <Label htmlFor="p-gold" size="small">{t("rr.piece.gold_weight_g")}</Label>
                <Input id="p-gold" size="small" type="number" step="0.01" min={0} value={draft.gold_weight_g ?? ""} onChange={(e) => set("gold_weight_g", e.target.value)} />
              </div>
              {text("care", true)}
              <fieldset className="flex flex-col gap-y-2">
                <legend className="txt-compact-small-plus">{t("rr.piece.lead_time")}</legend>
                <Text size="xsmall" className="text-ui-fg-subtle">{t("rr.piece.lead_time_hint")}</Text>
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-y-1">
                    <Label htmlFor="p-lmin" size="xsmall">{t("rr.piece.lead_min")}</Label>
                    <Input id="p-lmin" size="small" type="number" min={0} max={52} value={draft.lead_time_min_weeks} onChange={(e) => set("lead_time_min_weeks", e.target.value)} />
                  </div>
                  <div className="flex flex-col gap-y-1">
                    <Label htmlFor="p-lmax" size="xsmall">{t("rr.piece.lead_max")}</Label>
                    <Input id="p-lmax" size="small" type="number" min={0} max={52} value={draft.lead_time_max_weeks} onChange={(e) => set("lead_time_max_weeks", e.target.value)} />
                  </div>
                </div>
              </fieldset>
              {toggle("price_on_request")}
              {toggle("appointment_only")}
              {toggle("contains_antique")}
              {toggle("photos_are_placeholders")}
              <div className="flex justify-end">
                <Button size="small" type="submit" isLoading={saving} aria-disabled={saving}>{saving ? t("rr.saving") : t("rr.save")}</Button>
              </div>
            </form>
          </Tabs.Content>
          {piece ? (
            <Tabs.Content value="tr" forceMount className="data-[state=inactive]:hidden pt-4">
              <TranslationsEditor reference="piece" referenceId={piece.id} english={draft}
                fields={[
                  { key: "metal", label: t("rr.piece.metal") },
                  { key: "stones", label: t("rr.piece.stones"), multiline: true },
                  { key: "stone_details", label: t("rr.piece.stone_details"), multiline: true },
                  { key: "certificate", label: t("rr.piece.certificate") },
                  { key: "dimensions", label: t("rr.piece.dimensions") },
                  { key: "care", label: t("rr.piece.care"), multiline: true },
                ]} />
            </Tabs.Content>
          ) : null}
          <Tabs.Content value="3d" forceMount className="data-[state=inactive]:hidden pt-4 flex flex-col gap-y-4">
            <div className="flex flex-col gap-y-1">
              <Label htmlFor="p-3d" size="small">{t("rr.piece.model_3d_url")}</Label>
              <div className="flex items-center gap-x-2">
                <Input id="p-3d" size="small" className="flex-1" value={draft.model_3d_url ?? ""} onChange={(e) => set("model_3d_url", e.target.value)} placeholder="https://" />
                {/* Saves the link only; signing off is a separate step once the saved link has been checked. */}
                <Button size="small" variant="secondary" disabled={linkSaved} onClick={() => save()} isLoading={saving} aria-disabled={saving}>{t("rr.save")}</Button>
              </div>
            </div>
            {piece?.model_3d_signed_off_at ? (
              <div className="flex items-center justify-between">
                <Text size="small">{t("rr.piece.signed_off", { who: piece.model_3d_signed_off_by, when: formatDateTime(piece.model_3d_signed_off_at, i18n.language) })}</Text>
                <Button size="small" variant="secondary" onClick={() => save(undefined, { model_3d_sign_off: false })} aria-disabled={saving}>{t("rr.piece.withdraw")}</Button>
              </div>
            ) : (
              <div className="flex items-center justify-between">
                <Text size="small" className="text-ui-fg-subtle">{t("rr.piece.not_signed_off")}</Text>
                <Button size="small" variant="secondary" disabled={!draft.model_3d_url || !linkSaved} onClick={() => save(undefined, { model_3d_sign_off: true })} aria-disabled={saving}>{t("rr.piece.sign_off")}</Button>
              </div>
            )}
          </Tabs.Content>
        </Tabs>
      </div>
    </Container>
  )
}

// Medusa 2.23 places widgets after its own sections and ignores .before/.after; staff can move this card
// to the top once with the page's layout button, and the choice is kept for them.
export const config = defineWidgetConfig({ zone: "product.details", id: "rr:piece-details" })

export default PieceDetailsWidget
