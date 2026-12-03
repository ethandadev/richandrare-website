import { accessFor, decide, type StaffRole } from "../permissions"

describe("decide: notifications", () => {
  const list = (role: StaffRole | undefined, query?: Record<string, unknown>, opts: { method?: string; path?: string } = {}) =>
    decide({ role, method: opts.method ?? "GET", path: opts.path ?? "/admin/notifications", actorId: "u1", query }).allowed

  describe("editor", () => {
    it("may list the feed channel the dashboard bell uses", () => {
      expect(list("editor", { channel: "feed" })).toBe(true)
    })
    it("may add the other parameters the bell sends", () => {
      expect(list("editor", { channel: "feed", to: ["user_1", "a@b.c", ""], limit: "20", offset: "0", order: "-created_at" })).toBe(true)
    })
    it("may list the feed through a trailing slash or a different letter case", () => {
      expect(list("editor", { channel: "feed" }, { path: "/admin/notifications/?channel=feed" })).toBe(true)
      expect(list("editor", { channel: "feed" }, { path: "/admin/Notifications" })).toBe(true)
    })
    it("cannot list the email channel", () => {
      expect(list("editor", { channel: "email" })).toBe(false)
    })
    it("cannot list without a channel", () => {
      expect(list("editor")).toBe(false)
      expect(list("editor", {})).toBe(false)
      expect(list("editor", { limit: "50", offset: "0" })).toBe(false)
      expect(list("editor", { fields: "to" })).toBe(false)
    })
    it("may poll for the newest notification's time, as the unread dot does", () => {
      expect(list("editor", { limit: "1", offset: "0", fields: "created_at" })).toBe(true)
    })
    it("cannot widen the unread-dot poll", () => {
      const poll = { limit: "1", offset: "0", fields: "created_at" }
      expect(list("editor", { ...poll, channel: "email" })).toBe(false)
      expect(list("editor", { ...poll, to: "a@b.c" })).toBe(false)
      expect(list("editor", { ...poll, q: "a" })).toBe(false)
      expect(list("editor", { ...poll, order: "created_at" })).toBe(false)
      expect(list("editor", { ...poll, expand: "provider" })).toBe(false)
      expect(list("editor", { ...poll, extra: "x" })).toBe(false)
      expect(list("editor", { limit: "1", offset: "0" })).toBe(false)
      expect(list("editor", { limit: "1", fields: "created_at" })).toBe(false)
      expect(list("editor", { offset: "0", fields: "created_at" })).toBe(false)
      expect(list("editor", { ...poll, fields: "created_at,to" })).toBe(false)
      expect(list("editor", { ...poll, fields: "created_at,data" })).toBe(false)
      expect(list("editor", { ...poll, fields: "*" })).toBe(false)
      expect(list("editor", { ...poll, fields: "to" })).toBe(false)
      expect(list("editor", { ...poll, fields: "+to" })).toBe(false)
      expect(list("editor", { ...poll, limit: "2" })).toBe(false)
      expect(list("editor", { ...poll, limit: "0" })).toBe(false)
      expect(list("editor", { ...poll, offset: "1" })).toBe(false)
      expect(list("editor", { ...poll, limit: 1 })).toBe(false)
      expect(list("editor", { ...poll, offset: 0 })).toBe(false)
      expect(list("editor", { ...poll, limit: ["1"] })).toBe(false)
      expect(list("editor", { ...poll, limit: ["1", "50"] })).toBe(false)
      expect(list("editor", { ...poll, offset: ["0"] })).toBe(false)
      expect(list("editor", { ...poll, fields: ["created_at"] })).toBe(false)
      expect(list("editor", { ...poll, fields: ["created_at", "to"] })).toBe(false)
      expect(list("editor", { "limit[]": "1", offset: "0", fields: "created_at" })).toBe(false)
    })
    it("cannot poll for the time of one notification, or with another method", () => {
      const poll = { limit: "1", offset: "0", fields: "created_at" }
      expect(list("editor", poll, { path: "/admin/notifications/noti_1" })).toBe(false)
      for (const method of ["HEAD", "OPTIONS", "POST", "DELETE"]) {
        expect(list("editor", poll, { method })).toBe(false)
      }
    })
    it("cannot list with an empty or different channel", () => {
      expect(list("editor", { channel: "" })).toBe(false)
      expect(list("editor", { channel: "Feed" })).toBe(false)
      expect(list("editor", { channel: "feed,email" })).toBe(false)
      expect(list("editor", { channel: " feed" })).toBe(false)
    })
    it("cannot list with channel as an array", () => {
      expect(list("editor", { channel: ["feed"] })).toBe(false)
      expect(list("editor", { "channel[]": "feed" })).toBe(false)
    })
    it("cannot list with a repeated channel", () => {
      expect(list("editor", { channel: ["feed", "email"] })).toBe(false)
      expect(list("editor", { channel: ["feed", "feed"] })).toBe(false)
    })
    it("cannot list with an operator on channel", () => {
      expect(list("editor", { channel: { $ne: "x" } })).toBe(false)
      expect(list("editor", { "channel[$ne]": "x" })).toBe(false)
      expect(list("editor", { channel: "feed", "channel[$ne]": "x" })).toBe(false)
      expect(list("editor", { channel: "feed", "channel[]": "email" })).toBe(false)
      expect(list("editor", { channel: "feed", "channel.$ne": "x" })).toBe(false)
    })
    it("cannot open one notification, even with channel=feed", () => {
      expect(list("editor", { channel: "feed" }, { path: "/admin/notifications/noti_1" })).toBe(false)
      expect(list("editor", undefined, { path: "/admin/notifications/noti_1" })).toBe(false)
    })
    it("cannot reach the feed rule with another method", () => {
      for (const method of ["HEAD", "OPTIONS", "POST", "PUT", "DELETE"]) {
        expect(list("editor", { channel: "feed" }, { method })).toBe(false)
      }
    })
    it("cannot use the feed rule on another path", () => {
      expect(list("editor", { channel: "feed" }, { path: "/admin/notifications/noti_1/extra" })).toBe(false)
      expect(list("editor", { channel: "feed" }, { path: "/admin/orders" })).toBe(false)
      expect(list("editor", { channel: "feed" }, { path: "/admin/customers" })).toBe(false)
    })
  })

  it("gives an account with no role nothing, not even the feed or the unread poll", () => {
    expect(list(undefined, { channel: "feed" })).toBe(false)
    expect(list(undefined, { limit: "1", offset: "0", fields: "created_at" })).toBe(false)
  })

  it.each(["owner", "manager", "sales"] as const)("lets %s read the whole log and any notification", (role) => {
    expect(list(role)).toBe(true)
    expect(list(role, { channel: "email" })).toBe(true)
    expect(list(role, { channel: "feed" })).toBe(true)
    expect(list(role, undefined, { path: "/admin/notifications/noti_1" })).toBe(true)
  })

  it("lets only the owner change notifications", () => {
    expect(list("owner", undefined, { method: "POST" })).toBe(true)
    for (const role of ["manager", "sales", "editor"] as const) {
      for (const method of ["POST", "DELETE"]) {
        expect(list(role, { channel: "feed" }, { method })).toBe(false)
      }
    }
  })
})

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
