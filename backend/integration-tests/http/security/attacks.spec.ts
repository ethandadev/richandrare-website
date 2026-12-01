import { medusaIntegrationTestRunner } from "@medusajs/test-utils"
import { Modules } from "@medusajs/framework/utils"
import { createRegionsWorkflow } from "@medusajs/medusa/core-flows"
import { ADDRESS, createShop, createStaff } from "./fixtures"

jest.setTimeout(240 * 1000)

const ok = { validateStatus: () => true }

/**
 * Unusual attacks, tried against a real backend: races, switching currency
 * after payment is set up, and path tricks in uploads.
 */
medusaIntegrationTestRunner({
  testSuite: ({ api, getContainer }) => {
    describe("Unusual attacks", () => {
      let shop: Awaited<ReturnType<typeof createShop>>
      let headers: Record<string, string>

      beforeEach(async () => {
        shop = await createShop(getContainer())
        headers = { "x-publishable-api-key": shop.key }
      })

      const variant = () => shop.ring.variants[0].id
      const newCart = async (region_id = shop.region.id) =>
        (await api.post("/store/carts", { region_id, email: "buyer@test.local" }, { headers })).data.cart
      const ready = async (cartId: string) => {
        await api.post(`/store/carts/${cartId}/line-items`, { variant_id: variant(), quantity: 1 }, { headers })
        await api.post(`/store/carts/${cartId}`, { shipping_address: ADDRESS, billing_address: ADDRESS }, { headers })
        await api.post(`/store/carts/${cartId}/shipping-methods`, { option_id: shop.shippingOption.id }, { headers })
        const pc = await api.post("/store/payment-collections", { cart_id: cartId }, { headers })
        await api.post(`/store/payment-collections/${pc.data.payment_collection.id}/payment-sessions`, { provider_id: "pp_system_default" }, { headers })
      }
      const ordersFor = async (cartId: string) => {
        const { data } = await getContainer().resolve("query").graph({
          entity: "order_cart",
          fields: ["order_id"],
          filters: { cart_id: cartId },
        })
        return data.map((d: any) => d.order_id)
      }
      const paidMatchesTotal = async (orderId: string) => {
        const { data } = await getContainer().resolve("query").graph({
          entity: "order",
          fields: ["total", "currency_code", "payment_collections.currency_code", "payment_collections.payments.amount"],
          filters: { id: orderId },
        })
        const o = data[0]
        const paid = o.payment_collections.flatMap((pc: any) => pc.payments).reduce((s: number, p: any) => s + Number(p.amount), 0)
        return { paid, total: Number(o.total), sameCurrency: o.payment_collections.every((pc: any) => pc.currency_code === o.currency_code) }
      }

      it("makes one order, not two, when the same bag is paid for twice at the same moment", async () => {
        const cart = await newCart()
        await ready(cart.id)
        const results = await Promise.all(
          Array.from({ length: 5 }, () => api.post(`/store/carts/${cart.id}/complete`, {}, { headers, ...ok }))
        )
        const orderIds = new Set(results.filter((r) => r.data?.type === "order").map((r) => r.data.order.id))
        expect(orderIds.size).toBe(1)
        expect(await ordersFor(cart.id)).toHaveLength(1)
        const [id] = [...orderIds]
        const m = await paidMatchesTotal(id as string)
        expect(m.paid).toBe(m.total)
      })

      it("keeps the 5-per-piece limit when many adds arrive at once", async () => {
        const cart = await newCart()
        await Promise.all(
          Array.from({ length: 6 }, () =>
            api.post(`/store/carts/${cart.id}/line-items`, { variant_id: variant(), quantity: 3 }, { headers, ...ok })
          )
        )
        const { data } = await api.get(`/store/carts/${cart.id}`, { headers })
        const qty = data.cart.items.filter((i: any) => i.variant_id === variant()).reduce((s: number, i: any) => s + i.quantity, 0)
        expect(qty).toBeLessThanOrEqual(5)
      })

      it("never charges in one currency for an order in another, when the region changes after payment is set up", async () => {
        const { result: [cheap] } = await createRegionsWorkflow(getContainer()).run({
          input: { regions: [{ name: "Cheap", currency_code: "jpy", countries: ["jp"], payment_providers: ["pp_system_default"] }] },
        })
        const cart = await newCart()
        await ready(cart.id)
        await api.post(`/store/carts/${cart.id}`, { region_id: cheap.id }, { headers, ...ok })
        const r = await api.post(`/store/carts/${cart.id}/complete`, {}, { headers, ...ok })
        if (r.data?.type === "order") {
          const m = await paidMatchesTotal(r.data.order.id)
          expect(m.sameCurrency).toBe(true)
          expect(m.paid).toBe(m.total)
          expect(m.total).toBeGreaterThan(0)
        }
      })

      it("cannot write an upload outside the photo folder with ../ in its name", async () => {
        const owner = await createStaff(getContainer(), "owner")
        const files: any = getContainer().resolve(Modules.FILE)
        // Through the API, as a staff upload would arrive.
        const form = new FormData()
        form.append("files", new Blob([Buffer.from("x")], { type: "image/webp" }), "../../../../tmp/rr-escape.webp")
        const r = await api.post("/admin/uploads", form, { headers: owner.headers, ...ok })
        if (r.status === 200) {
          for (const f of r.data.files) {
            expect(f.url).not.toMatch(/\.\.\//)
            expect(f.url).toMatch(/\/static\//)
          }
        }
        // And straight to the file module, which is where the path is built.
        await expect(
          files.createFiles({ filename: "../../../../tmp/rr-escape-2.webp", mimeType: "image/webp", content: Buffer.from("x").toString("base64"), access: "public" })
        ).rejects.toThrow()
        const fs = await import("node:fs")
        expect(fs.existsSync("/tmp/rr-escape.webp")).toBe(false)
        expect(fs.existsSync("/tmp/rr-escape-2.webp")).toBe(false)
      })
    })
  },
})
