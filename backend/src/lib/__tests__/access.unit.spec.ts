import { accessFor } from "../permissions"

describe("accessFor", () => {
  it("opens everything for the owner", () => {
    expect(accessFor("owner", "u1")).toEqual({ role: "owner", staff_roles: true, change_log: true, appointments: true, content_edit: true })
  })
  it("gives a manager the change log but not staff roles", () => {
    expect(accessFor("manager", "u1")).toMatchObject({ staff_roles: false, change_log: true, appointments: true, content_edit: true })
  })
  it("lets sales read website content but not change it", () => {
    expect(accessFor("sales", "u1")).toMatchObject({ staff_roles: false, change_log: false, appointments: true, content_edit: false })
  })
  it("keeps editors to content", () => {
    expect(accessFor("editor", "u1")).toMatchObject({ staff_roles: false, change_log: false, appointments: false, content_edit: true })
  })
  it("opens nothing without a role", () => {
    expect(accessFor(undefined, "u1")).toEqual({ role: null, staff_roles: false, change_log: false, appointments: false, content_edit: false })
  })
})
