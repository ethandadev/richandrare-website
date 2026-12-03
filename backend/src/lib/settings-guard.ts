import { STAFF_NOTIFY_SETTING } from "./email/send"
import type { StaffRole } from "./permissions"

/**
 * Site settings are open to content editors, but some are private: the staff
 * inbox list decides who receives every order and appointment email, and a
 * private setting turned public is served to the whole storefront. Editors may
 * change the text of public settings only. Owners and managers may do anything.
 */
export function mayChangePrivateSettings(role: StaffRole | undefined): boolean {
  return role === "owner" || role === "manager"
}

export const PRIVATE_SETTINGS_MESSAGE = "Only the owner or a manager can change private settings such as the staff email list."

// Only "key" and "is_public" are read. The type is loose because the route passes whatever the content type parsed.
type SettingFields = Record<string, unknown>

/**
 * Returns the refusal message, or null when the change may go ahead.
 * "body" is what will be written; "existing" is the saved row (update and delete).
 * A row that is not clearly public counts as private, the same way the store route reads it.
 */
export function settingsRefusal(opts: {
  role: StaffRole | undefined
  action: "create" | "update" | "delete"
  body?: SettingFields
  existing?: SettingFields
}): string | null {
  if (mayChangePrivateSettings(opts.role)) return null
  const { action, body = {}, existing } = opts

  if (action === "create") {
    if (body.key === STAFF_NOTIFY_SETTING || body.is_public === false) return PRIVATE_SETTINGS_MESSAGE
    return null
  }

  // Without the saved row there is nothing to compare with, so refuse.
  if (!existing || existing.is_public !== true) return PRIVATE_SETTINGS_MESSAGE
  if (action === "delete") return null

  // The admin sends unchanged hidden fields with every save, so only a different value is a change.
  if (body.is_public !== undefined && body.is_public !== existing.is_public) return PRIVATE_SETTINGS_MESSAGE
  if (body.key !== undefined && body.key !== existing.key) return PRIVATE_SETTINGS_MESSAGE
  return null
}
