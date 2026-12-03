import { medusaIntegrationTestRunner } from "@medusajs/test-utils"
import { createStaff } from "./fixtures"
import { CONTENT_MODULE } from "../../../src/modules/content"
import { STAFF_NOTIFY_SETTING } from "../../../src/lib/email/send"

jest.setTimeout(120 * 1000)

const ok = { validateStatus: () => true }

medusaIntegrationTestRunner({
  testSuite: ({ api, getContainer }) => {
    describe("Admin roles", () => {
      let staff: Record<string, { headers: Record<string, string>; user: any }>

      beforeEach(async () => {
        const c = getContainer()
        staff = {
          owner: await createStaff(c, "owner"),
          manager: await createStaff(c, "manager"),
          sales: await createStaff(c, "sales"),
          editor: await createStaff(c, "editor"),
          none: await createStaff(c, "none"),
        }
      })

      const get = (who: string, path: string) => api.get(path, { headers: staff[who].headers, ...ok })
      const post = (who: string, path: string, body: unknown = {}) => api.post(path, body, { headers: staff[who].headers, ...ok })

      it("refuses an account with no role", async () => {
        expect((await get("none", "/admin/products")).status).toBe(403)
        expect((await get("none", "/admin/orders")).status).toBe(403)
      })

      it("keeps orders and customers from content editors", async () => {
        expect((await get("editor", "/admin/orders")).status).toBe(403)
        expect((await get("editor", "/admin/customers")).status).toBe(403)
      })

      it("cannot be bypassed by changing the letter case of the path", async () => {
        // Express matches routes case-insensitively, so /admin/Orders reaches the orders route.
        expect((await get("editor", "/admin/Orders")).status).toBe(403)
        expect((await get("editor", "/admin/CUSTOMERS")).status).toBe(403)
        expect((await get("editor", "/admin/Staff")).status).toBe(403)
        expect((await get("sales", "/admin/AUDIT")).status).toBe(403)
        expect((await post("sales", "/admin/orders/order_123/CANCEL")).status).toBe(403)
        expect((await post("sales", "/admin/orders/order_123/Credit-Lines", { amount: 1, reference: "x", reference_id: "x" })).status).toBe(403)
      })

      it("cannot be bypassed with a trailing slash or doubled slashes", async () => {
        expect((await post("sales", "/admin/orders/order_123/cancel/")).status).toBe(403)
        expect([403, 404]).toContain((await get("editor", "/admin//orders")).status)
      })

      it("keeps customer names and emails out of global search for editors", async () => {
        expect((await get("editor", "/admin/search?q=a")).status).toBe(403)
      })

      it("keeps the notification log, which holds customer emails, from editors but leaves the dashboard bell's feed open", async () => {
        // The bell lists channel=feed. Our emails are on channel=email, with the customer's address in `to`.
        const me = staff.editor.user
        const bell = `/admin/notifications?channel=feed&limit=20&offset=0&to[0]=${me.id}&to[1]=${encodeURIComponent(me.email)}`
        expect((await get("editor", "/admin/notifications?channel=feed")).status).toBe(200)
        expect((await get("editor", bell)).status).toBe(200)
        expect((await get("editor", "/admin/Notifications/?channel=feed")).status).toBe(200)

        expect((await get("editor", "/admin/notifications")).status).toBe(403)
        expect((await get("editor", "/admin/notifications?channel=email")).status).toBe(403)
        expect((await get("editor", "/admin/notifications?channel[]=feed")).status).toBe(403)
        expect((await get("editor", "/admin/notifications?channel=feed&channel=email")).status).toBe(403)
        expect((await get("editor", "/admin/notifications?channel[$ne]=x")).status).toBe(403)
        expect((await get("editor", "/admin/notifications?channel=feed&channel[]=email")).status).toBe(403)

        // The bell's unread dot asks for the newest notification's time, with no channel. Nothing more is allowed.
        expect((await get("editor", "/admin/notifications?limit=1&offset=0&fields=created_at")).status).toBe(200)
        expect((await get("editor", "/admin/notifications?limit=1&offset=0&fields=to")).status).toBe(403)
        expect((await get("editor", "/admin/notifications?limit=1&offset=0&fields=created_at,to")).status).toBe(403)
        expect((await get("editor", "/admin/notifications?limit=2&offset=0&fields=created_at")).status).toBe(403)
        expect((await get("editor", "/admin/notifications?limit=1&offset=0&fields=created_at&q=a")).status).toBe(403)

        // One notification is never open to editors, whatever the query says.
        expect((await get("editor", "/admin/notifications/noti_1")).status).toBe(403)
        expect((await get("editor", "/admin/notifications/noti_1?channel=feed")).status).toBe(403)
        expect((await post("editor", "/admin/notifications?channel=feed")).status).toBe(403)
      })

      it("lets owner, manager and sales read the whole notification log, but only the owner change it", async () => {
        for (const who of ["owner", "manager", "sales"]) {
          expect((await get(who, "/admin/notifications")).status).toBe(200)
          expect((await get(who, "/admin/notifications?channel=email")).status).toBe(200)
          expect((await get(who, "/admin/notifications?channel=feed")).status).toBe(200)
          expect((await get(who, "/admin/notifications/noti_1")).status).toBe(404)
        }
        expect((await post("manager", "/admin/notifications")).status).toBe(403)
        expect((await post("sales", "/admin/notifications")).status).toBe(403)
        expect((await post("owner", "/admin/notifications")).status).not.toBe(403)
      })

      it("lets sales staff not cancel orders or give credit", async () => {
        expect((await post("sales", "/admin/orders/order_123/cancel")).status).toBe(403)
        expect((await post("sales", "/admin/orders/order_123/credit-lines", {})).status).toBe(403)
      })

      it("lets content editors not change prices, directly or by spreadsheet import", async () => {
        expect((await post("editor", "/admin/products/prod_1/variants/variant_1", { prices: [{ amount: 1, currency_code: "hkd" }] })).status).toBe(403)
        expect((await post("editor", "/admin/price-lists", {})).status).toBe(403)
        expect((await post("editor", "/admin/promotions", {})).status).toBe(403)
        // The product import takes a CSV whose columns include variant prices.
        expect((await post("editor", "/admin/products/imports", {})).status).toBe(403)
        expect((await post("editor", "/admin/products/import", {})).status).toBe(403)
        expect((await post("editor", "/admin/products/imports/abc/confirm", {})).status).toBe(403)
      })

      it("lets content editors not put a price-on-request piece on sale", async () => {
        // A piece's details are editable by editors, but not whether it is sold online.
        expect((await post("editor", "/admin/pieces/prod_1", { price_on_request: false })).status).toBe(403)
        expect((await post("editor", "/admin/pieces/prod_1", { stones: "Diamond" })).status).not.toBe(403)
        expect([200, 404]).toContain((await post("manager", "/admin/pieces/prod_1", { price_on_request: false })).status)
      })

      it("runs Medusa's role routes outside /admin through the same staff check", async () => {
        expect((await post("editor", "/rbac/roles", { name: "x" })).status).toBe(403)
        expect((await post("manager", "/rbac/roles", { name: "x" })).status).toBe(403)
        expect((await get("none", "/rbac/roles")).status).toBe(403)
      })

      it("lets only the owner change roles", async () => {
        const target = staff.editor.user.id
        expect((await post("manager", `/admin/staff/${target}`, { role: "owner" })).status).toBe(403)
        expect((await post("editor", `/admin/staff/${staff.editor.user.id}`, { role: "owner" })).status).toBe(403)
        expect((await post("owner", `/admin/staff/${target}`, { role: "sales" })).status).toBe(200)
      })

      it("does not let staff give themselves a role through their own profile", async () => {
        const me = staff.editor.user.id
        const r = await post("editor", `/admin/users/${me}`, { metadata: { role: "owner" } })
        expect([200, 400]).toContain(r.status)
        expect((await get("editor", "/admin/orders")).status).toBe(403)
      })

      it("refuses invites to non-owners, including the invite tokens", async () => {
        expect((await get("manager", "/admin/invites")).status).toBe(403)
        expect((await get("manager", "/admin/Invites")).status).toBe(403)
      })

      describe("private site settings", () => {
        let inbox: any
        let tagline: any

        beforeEach(async () => {
          const content: any = getContainer().resolve(CONTENT_MODULE)
          inbox = await content.createSiteSettings({ key: STAFF_NOTIFY_SETTING, label: "Order inboxes", value: "shop@test.local", is_public: false })
          tagline = await content.createSiteSettings({ key: "tagline", label: "Tagline", value: "Old words", is_public: true })
        })

        const settingsPath = (row: { id: string }) => `/admin/content/settings/${row.id}`
        const saved = async (id: string) => (await (getContainer().resolve(CONTENT_MODULE) as any).retrieveSiteSetting(id))

        it("keeps the staff email list from content editors", async () => {
          const r = await post("editor", settingsPath(inbox), { value: "me@evil.example" })
          expect(r.status).toBe(403)
          expect(r.data.type).toBe("not_allowed")
          expect(r.data.message).toMatch(/owner or a manager/)
          expect((await saved(inbox.id)).value).toBe("shop@test.local")
        })

        it("keeps editors from making a private setting public, or a public one private", async () => {
          expect((await post("editor", settingsPath(inbox), { is_public: true })).status).toBe(403)
          expect((await saved(inbox.id)).is_public).toBe(false)
          expect((await post("editor", settingsPath(tagline), { is_public: false })).status).toBe(403)
          expect((await saved(tagline.id)).is_public).toBe(true)
        })

        it("keeps editors from renaming a setting", async () => {
          expect((await post("editor", settingsPath(tagline), { key: STAFF_NOTIFY_SETTING })).status).toBe(403)
          expect((await saved(tagline.id)).key).toBe("tagline")
        })

        it("keeps editors from deleting a private setting", async () => {
          const r = await api.delete(settingsPath(inbox), { headers: staff.editor.headers, ...ok })
          expect(r.status).toBe(403)
          expect(r.data.type).toBe("not_allowed")
          expect((await saved(inbox.id)).key).toBe(STAFF_NOTIFY_SETTING)
        })

        it("keeps editors from creating the staff email list or a private setting", async () => {
          const content: any = getContainer().resolve(CONTENT_MODULE)
          await content.deleteSiteSettings([inbox.id])
          expect((await post("editor", "/admin/content/settings", { key: STAFF_NOTIFY_SETTING, label: "Inboxes", value: "me@evil.example" })).status).toBe(403)
          expect((await post("editor", "/admin/content/settings", { key: "hidden_note", label: "Note", value: "x", is_public: false })).status).toBe(403)
          const [rows] = await content.listAndCountSiteSettings({ key: [STAFF_NOTIFY_SETTING, "hidden_note"] })
          expect(rows).toEqual([])
        })

        it("still lets editors save a public setting with the hidden fields unchanged", async () => {
          const r = await post("editor", settingsPath(tagline), { label: "Tagline", value: "New words", is_public: true, key: "tagline" })
          expect(r.status).toBe(200)
          expect((await saved(tagline.id)).value).toBe("New words")
          expect((await post("editor", settingsPath(tagline), { value: "Newer words", is_public: true })).status).toBe(200)
        })

        it("still lets editors create and delete a public setting", async () => {
          const made = await post("editor", "/admin/content/settings", { key: "footer_note", label: "Footer note", value: "Hello" })
          expect(made.status).toBe(201)
          const r = await api.delete(settingsPath(made.data.item), { headers: staff.editor.headers, ...ok })
          expect(r.status).toBe(200)
        })

        it("lets managers and the owner change the staff email list", async () => {
          expect((await post("manager", settingsPath(inbox), { value: "manager@test.local" })).status).toBe(200)
          expect((await saved(inbox.id)).value).toBe("manager@test.local")
          expect((await post("owner", settingsPath(inbox), { value: "owner@test.local" })).status).toBe(200)
          expect((await saved(inbox.id)).value).toBe("owner@test.local")
        })

        it("lets the owner and managers make a setting public or delete it", async () => {
          expect((await post("manager", settingsPath(inbox), { is_public: true })).status).toBe(200)
          expect((await api.delete(settingsPath(inbox), { headers: staff.owner.headers, ...ok })).status).toBe(200)
        })
      })
    })
  },
})
