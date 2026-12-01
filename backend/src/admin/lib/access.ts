import { useEffect, useState } from "react"
import { api } from "./api"

export type Access = {
  role: "owner" | "manager" | "sales" | "editor" | null
  staff_roles: boolean
  change_log: boolean
  appointments: boolean
  content_edit: boolean
}

const NONE: Access = { role: null, staff_roles: false, change_log: false, appointments: false, content_edit: false }
let pending: Promise<Access> | null = null

/** What the signed-in staff member's role opens. Asked once per page load; null while loading. */
export function useAccess(): Access | null {
  const [access, setAccess] = useState<Access | null>(null)
  useEffect(() => {
    let live = true
    pending ??= api<Access>("/admin/me/access").catch((e) => {
      pending = null
      // No role yet: nothing opens. Any other failure: let the server decide screen by screen.
      return e.status === 403 ? NONE : { role: null, staff_roles: true, change_log: true, appointments: true, content_edit: true }
    })
    pending.then((a) => live && setAccess(a))
    return () => { live = false }
  }, [])
  return access
}

/** Error text for staff: a refusal in their own language, anything else as the server wrote it. */
export function errorText(e: any, t: (k: string) => string): string {
  return e?.status === 403 ? t("rr.no_access") : e?.message || String(e)
}
