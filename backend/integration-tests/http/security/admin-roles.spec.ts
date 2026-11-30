import { medusaIntegrationTestRunner } from "@medusajs/test-utils"
import { createStaff } from "./fixtures"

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
    })
  },
})
