import { mayChangePrivateSettings, PRIVATE_SETTINGS_MESSAGE, settingsRefusal } from "../settings-guard"
import { STAFF_NOTIFY_SETTING } from "../email/send"
import type { StaffRole } from "../permissions"

const publicRow = { key: "tagline", is_public: true }
const privateRow = { key: STAFF_NOTIFY_SETTING, is_public: false }
const refused = PRIVATE_SETTINGS_MESSAGE

describe("mayChangePrivateSettings", () => {
  it("is for the owner and managers only", () => {
    expect(mayChangePrivateSettings("owner")).toBe(true)
    expect(mayChangePrivateSettings("manager")).toBe(true)
    expect(mayChangePrivateSettings("editor")).toBe(false)
    expect(mayChangePrivateSettings("sales")).toBe(false)
    expect(mayChangePrivateSettings(undefined)).toBe(false)
  })
})

describe("settingsRefusal for owners and managers", () => {
  const roles: StaffRole[] = ["owner", "manager"]

  it("allows every change", () => {
    for (const role of roles) {
      expect(settingsRefusal({ role, action: "create", body: { key: STAFF_NOTIFY_SETTING, is_public: false } })).toBeNull()
      expect(settingsRefusal({ role, action: "update", body: { key: "other", is_public: true }, existing: privateRow })).toBeNull()
      expect(settingsRefusal({ role, action: "update", body: { value: "a@b.co" }, existing: privateRow })).toBeNull()
      expect(settingsRefusal({ role, action: "delete", existing: privateRow })).toBeNull()
    }
  })
})

describe("settingsRefusal on create by an editor", () => {
  const role = "editor"

  it("refuses the staff inbox list, however it is sent", () => {
    expect(settingsRefusal({ role, action: "create", body: { key: STAFF_NOTIFY_SETTING } })).toBe(refused)
    expect(settingsRefusal({ role, action: "create", body: { key: STAFF_NOTIFY_SETTING, is_public: true } })).toBe(refused)
  })

  it("refuses a private setting", () => {
    expect(settingsRefusal({ role, action: "create", body: { key: "secret_note", is_public: false } })).toBe(refused)
  })

  it("allows a public setting, with or without is_public", () => {
    expect(settingsRefusal({ role, action: "create", body: { key: "tagline" } })).toBeNull()
    expect(settingsRefusal({ role, action: "create", body: { key: "tagline", is_public: true } })).toBeNull()
  })
})

describe("settingsRefusal on update by an editor", () => {
  const role = "editor"

  it("refuses any change to a private setting, even an unchanged save", () => {
    expect(settingsRefusal({ role, action: "update", body: { value: "me@evil.example" }, existing: privateRow })).toBe(refused)
    expect(settingsRefusal({ role, action: "update", body: { is_public: false }, existing: privateRow })).toBe(refused)
    expect(settingsRefusal({ role, action: "update", body: { is_public: true }, existing: privateRow })).toBe(refused)
  })

  it("refuses to make a public setting private or to rename it", () => {
    expect(settingsRefusal({ role, action: "update", body: { is_public: false }, existing: publicRow })).toBe(refused)
    expect(settingsRefusal({ role, action: "update", body: { key: STAFF_NOTIFY_SETTING }, existing: publicRow })).toBe(refused)
    expect(settingsRefusal({ role, action: "update", body: { key: "other" }, existing: publicRow })).toBe(refused)
  })

  it("accepts the unchanged hidden fields the admin sends with every save", () => {
    expect(settingsRefusal({ role, action: "update", body: { is_public: true }, existing: publicRow })).toBeNull()
    expect(settingsRefusal({ role, action: "update", body: { key: "tagline", is_public: true }, existing: publicRow })).toBeNull()
  })

  it("allows editing the text of a public setting", () => {
    expect(settingsRefusal({ role, action: "update", body: { label: "Tagline", value: "New words" }, existing: publicRow })).toBeNull()
  })

  it("refuses when the saved row is missing or unclear", () => {
    expect(settingsRefusal({ role, action: "update", body: { value: "x" } })).toBe(refused)
    expect(settingsRefusal({ role, action: "update", body: { value: "x" }, existing: { key: "a" } })).toBe(refused)
    expect(settingsRefusal({ role, action: "update", body: { value: "x" }, existing: { key: "a", is_public: null } })).toBe(refused)
  })

  it("refuses an is_public that is not a plain true", () => {
    expect(settingsRefusal({ role, action: "update", body: { is_public: null }, existing: publicRow })).toBe(refused)
    expect(settingsRefusal({ role, action: "update", body: { is_public: "true" }, existing: publicRow })).toBe(refused)
  })
})

describe("settingsRefusal on delete by an editor", () => {
  it("refuses a private setting", () => {
    expect(settingsRefusal({ role: "editor", action: "delete", existing: privateRow })).toBe(refused)
  })

  it("allows a public setting", () => {
    expect(settingsRefusal({ role: "editor", action: "delete", existing: publicRow })).toBeNull()
  })

  it("refuses when the saved row is missing", () => {
    expect(settingsRefusal({ role: "editor", action: "delete" })).toBe(refused)
  })
})

describe("settingsRefusal without a role", () => {
  it("is treated like an editor on every action", () => {
    expect(settingsRefusal({ role: undefined, action: "create", body: { key: STAFF_NOTIFY_SETTING } })).toBe(refused)
    expect(settingsRefusal({ role: undefined, action: "update", body: { is_public: false }, existing: publicRow })).toBe(refused)
    expect(settingsRefusal({ role: undefined, action: "delete", existing: privateRow })).toBe(refused)
  })
})
