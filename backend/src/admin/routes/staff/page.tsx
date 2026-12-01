import { defineRouteConfig } from "@medusajs/admin-sdk"
import { ShieldCheck } from "@medusajs/icons"
import { Badge, Button, Container, Heading, Select, Table, Tabs, Text, toast } from "@medusajs/ui"
import { useCallback, useEffect, useState } from "react"
import { useTranslation } from "react-i18next"
import { Link } from "react-router-dom"
import { api } from "../../lib/api"
import { errorText, useAccess } from "../../lib/access"
import { LoadError } from "../../lib/load-error"
import { formatDateTime } from "../../lib/format"

const ROLES = ["owner", "manager", "sales", "editor"] as const

function StaffRoles() {
  const { t } = useTranslation()
  const [staff, setStaff] = useState<any[] | null>(null)
  const [error, setError] = useState<any>(null)
  const [saving, setSaving] = useState<string | null>(null)
  const load = useCallback(() => {
    setError(null)
    api<{ staff: any[] }>("/admin/staff").then((r) => setStaff(r.staff)).catch((e) => setError(e))
  }, [])
  useEffect(load, [load])

  const setRole = async (userId: string, role: string) => {
    if (saving) return
    setSaving(userId)
    try {
      await api(`/admin/staff/${userId}`, { method: "POST", json: { role: role === "none" ? null : role } })
      toast.success(t("rr.saved"))
      load()
    } catch (e: any) {
      toast.error(errorText(e, t))
    } finally {
      setSaving(null)
    }
  }

  if (error) return <LoadError error={error} onRetry={load} className="pt-4" />
  if (!staff) return <Text size="small" className="pt-4">{t("rr.loading")}</Text>
  return (
    <div className="flex flex-col gap-y-4 pt-4">
      {/* New staff are invited from Medusa's own users screen, then given a role here. */}
      <div className="flex justify-end">
        <Button size="small" variant="secondary" asChild><Link to="/settings/users">{t("rr.staff.invite")}</Link></Button>
      </div>
      <div className="rr-table"><Table>
        <Table.Header><Table.Row>
          <Table.HeaderCell>{t("rr.staff.person")}</Table.HeaderCell>
          <Table.HeaderCell>{t("rr.staff.role")}</Table.HeaderCell>
          <Table.HeaderCell className="hidden md:table-cell">{t("rr.staff.can")}</Table.HeaderCell>
        </Table.Row></Table.Header>
        <Table.Body>
          {staff.map((s) => (
            <Table.Row key={s.user_id}>
              <Table.Cell>{[s.first_name, s.last_name].filter(Boolean).join(" ") || s.email}{s.first_name || s.last_name ? <><br /><span className="text-ui-fg-subtle">{s.email}</span></> : null}{s.is_me ? <Badge size="2xsmall" className="ml-2">{t("rr.staff.you")}</Badge> : null}</Table.Cell>
              <Table.Cell>
                <Select value={s.role ?? "none"} onValueChange={(v) => setRole(s.user_id, v)} disabled={saving === s.user_id}>
                  <Select.Trigger className="w-44" aria-label={t("rr.staff.role")}><Select.Value /></Select.Trigger>
                  <Select.Content>
                    <Select.Item value="none">{t("rr.staff.no_access")}</Select.Item>
                    {ROLES.map((r) => <Select.Item key={r} value={r}>{t(`rr.staff.r_${r}`)}</Select.Item>)}
                  </Select.Content>
                </Select>
              </Table.Cell>
              <Table.Cell className="hidden md:table-cell text-ui-fg-subtle">{s.role && s.role !== "none" ? t(`rr.staff.d_${s.role}`) : "-"}</Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table></div>
    </div>
  )
}

function ChangeLog() {
  const { t, i18n } = useTranslation()
  const [items, setItems] = useState<any[] | null>(null)
  const [count, setCount] = useState(0)
  const [offset, setOffset] = useState(0)
  const [refused, setRefused] = useState(false)
  const [error, setError] = useState<any>(null)
  const load = useCallback(() => {
    setError(null)
    api<{ items: any[]; count: number }>(`/admin/audit?limit=50&offset=${offset}${refused ? "&refused=true" : ""}`)
      .then((r) => { setItems(r.items); setCount(r.count) })
      .catch((e) => setError(e))
  }, [offset, refused])
  useEffect(load, [load])
  if (error) return <LoadError error={error} onRetry={load} className="pt-4" />
  if (!items) return <Text size="small" className="pt-4">{t("rr.loading")}</Text>
  return (
    <div className="flex flex-col gap-y-4 pt-4">
      <div className="flex items-center justify-between">
        <Button size="small" variant="secondary" onClick={() => { setOffset(0); setRefused(!refused) }}>{refused ? t("rr.audit.show_all") : t("rr.audit.show_refused")}</Button>
      </div>
      {items.length === 0 ? <Text size="small" className="text-ui-fg-subtle">{t("rr.audit.empty")}</Text> : (
        <div className="rr-table"><Table>
          <Table.Header><Table.Row>
            <Table.HeaderCell>{t("rr.audit.when")}</Table.HeaderCell>
            <Table.HeaderCell>{t("rr.audit.who")}</Table.HeaderCell>
            <Table.HeaderCell>{t("rr.audit.what")}</Table.HeaderCell>
            <Table.HeaderCell>{t("rr.audit.result")}</Table.HeaderCell>
          </Table.Row></Table.Header>
          <Table.Body>
            {items.map((a) => (
              <Table.Row key={a.id}>
                <Table.Cell className="tabular-nums whitespace-nowrap">{formatDateTime(a.created_at, i18n.language)}</Table.Cell>
                <Table.Cell>{a.actor_email}<br /><span className="text-ui-fg-subtle">{a.role ?? "-"}</span></Table.Cell>
                <Table.Cell className="max-w-[420px]"><code className="txt-compact-xsmall">{a.method} {a.path}</code></Table.Cell>
                <Table.Cell><Badge size="2xsmall" color={!a.allowed ? "red" : a.status < 400 ? "green" : "orange"}>{!a.allowed ? t("rr.audit.refused") : a.status}</Badge></Table.Cell>
              </Table.Row>
            ))}
          </Table.Body>
        </Table></div>
      )}
      {count > 0 ? <div className="flex items-center justify-between">
        <Text size="small" className="tabular-nums text-ui-fg-subtle">{offset + 1}–{Math.min(offset + 50, count)} / {count}</Text>
        <div className="flex gap-x-2">
          <Button size="small" variant="secondary" disabled={offset === 0} onClick={() => setOffset(Math.max(0, offset - 50))}>{t("rr.prev")}</Button>
          <Button size="small" variant="secondary" disabled={offset + 50 >= count} onClick={() => setOffset(offset + 50)}>{t("rr.next")}</Button>
        </div>
      </div> : null}
    </div>
  )
}

const StaffPage = () => {
  const { t } = useTranslation()
  const access = useAccess()
  const [asked, setTab] = useState(new URLSearchParams(window.location.search).get("tab") || "roles")
  // Only the tabs this role can open; a link to another tab opens the first one it can.
  const tabs = access ? [access.staff_roles && "roles", access.change_log && "log"].filter(Boolean) as string[] : []
  const tab = tabs.includes(asked) ? asked : tabs[0]
  const change = (v: string) => {
    setTab(v)
    const u = new URL(window.location.href)
    u.searchParams.set("tab", v)
    window.history.replaceState(null, "", u)
  }
  return (
    <Container className="flex flex-col gap-y-2 p-6">
      <Heading level="h1">{t("rr.staff.title")}</Heading>
      {!access ? <Text size="small">{t("rr.loading")}</Text> : !tab ? (
        <Text size="small" className="text-ui-fg-subtle">{t("rr.no_access")}</Text>
      ) : (
        <Tabs value={tab} onValueChange={change}>
          <Tabs.List className="rr-tabs">
            {tabs.includes("roles") ? <Tabs.Trigger value="roles">{t("rr.staff.tab_roles")}</Tabs.Trigger> : null}
            {tabs.includes("log") ? <Tabs.Trigger value="log">{t("rr.staff.tab_log")}</Tabs.Trigger> : null}
          </Tabs.List>
          {tabs.includes("roles") ? <Tabs.Content value="roles"><StaffRoles /></Tabs.Content> : null}
          {tabs.includes("log") ? <Tabs.Content value="log"><ChangeLog /></Tabs.Content> : null}
        </Tabs>
      )}
    </Container>
  )
}

export const config = defineRouteConfig({ label: "rr.staff.nav", translationNs: "translation", icon: ShieldCheck })

export default StaffPage
