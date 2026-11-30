import { medusaIntegrationTestRunner } from "@medusajs/test-utils"
import { Modules } from "@medusajs/framework/utils"
import { updateProductVariantsWorkflow } from "@medusajs/medusa/core-flows"
import jwt from "jsonwebtoken"
import { ADDRESS, createCustomer, createShop, TEST_JWT_SECRET } from "./fixtures"

jest.setTimeout(180 * 1000)

const ok = { validateStatus: () => true }

medusaIntegrationTestRunner({
  testSuite: ({ api, getContainer }) => {
    describe("Cart and checkout", () => {
      let shop: Awaited<ReturnType<typeof createShop>>
      let headers: Record<string, string>

      beforeEach(async () => {
        shop = await createShop(getContainer())
        headers = { "x-publishable-api-key": shop.key }
      })

      const newCart = async () => {
        const r = await api.post("/store/carts", { region_id: shop.region.id, email: "buyer@test.local" }, { headers })
        return r.data.cart
      }
      const variantOf = (p: any) => p.variants[0].id
      const addLine = (cartId: string, body: Record<string, unknown>) =>
        api.post(`/store/carts/${cartId}/line-items`, body, { headers, ...ok })

      it("uses the price from the catalogue, whatever the shopper sends", async () => {
        const cart = await newCart()
        const r = await addLine(cart.id, { variant_id: variantOf(shop.ring), quantity: 1, unit_price: 1, is_custom_price: true, metadata: { unit_price: 1 } })
        if (r.status === 200) {
          expect(r.data.cart.items[0].unit_price).toBe(50000)
          expect(r.data.cart.total).toBe(50000)
        } else {
          expect(r.status).toBe(400)
        }
      })

      it("refuses zero, negative and fractional quantities", async () => {
        const cart = await newCart()
        for (const quantity of [0, -1, 0.5, 0.001]) {
          const r = await addLine(cart.id, { variant_id: variantOf(shop.ring), quantity })
          expect({ quantity, status: r.status }).toEqual({ quantity, status: 400 })
        }
      })

      it("refuses changing a line to a fractional quantity", async () => {
        const cart = await newCart()
        const added = await addLine(cart.id, { variant_id: variantOf(shop.ring), quantity: 1 })
        const lineId = added.data.cart.items[0].id
        const r = await api.post(`/store/carts/${cart.id}/line-items/${lineId}`, { quantity: 0.01 }, { headers, ...ok })
        expect(r.status).toBe(400)
      })

      it("refuses huge quantities that could overflow totals", async () => {
        const cart = await newCart()
        const r = await addLine(cart.id, { variant_id: variantOf(shop.ring), quantity: 1e12 })
        expect(r.status).toBe(400)
      })

      it("does not sell a price-on-request piece online", async () => {
        const cart = await newCart()
        const r = await addLine(cart.id, { variant_id: variantOf(shop.onRequest), quantity: 1 })
        expect(r.status).toBe(400)
      })

      it("still sells a by-appointment piece online", async () => {
        const cart = await newCart()
        const r = await addLine(cart.id, { variant_id: variantOf(shop.byAppointment), quantity: 1 })
        expect(r.status).toBe(200)
      })

      it("caps one piece at 5 per bag, also when added in steps", async () => {
        const cart = await newCart()
        expect((await addLine(cart.id, { variant_id: variantOf(shop.ring), quantity: 6 })).status).toBe(400)
        expect((await addLine(cart.id, { variant_id: variantOf(shop.ring), quantity: 3 })).status).toBe(200)
        expect((await addLine(cart.id, { variant_id: variantOf(shop.ring), quantity: 3 })).status).toBe(400)
      })

      it("lets a shopper remove a line by setting it to zero", async () => {
        const cart = await newCart()
        const added = await addLine(cart.id, { variant_id: variantOf(shop.ring), quantity: 1 })
        const r = await api.post(`/store/carts/${cart.id}/line-items/${added.data.cart.items[0].id}`, { quantity: 0 }, { headers, ...ok })
        expect(r.status).toBe(200)
      })

      it("refuses checkout if a piece became price on request after it was added", async () => {
        const cart = await newCart()
        await addLine(cart.id, { variant_id: variantOf(shop.ring), quantity: 1 })
        const jewellery: any = getContainer().resolve("jewellery")
        const [piece] = await jewellery.listPieces({ product_id: shop.ring.id })
        await jewellery.updatePieces({ id: piece.id, price_on_request: true })
        const r = await checkout(cart.id)
        expect(r.data.type === "order").toBe(false)
        expect(JSON.stringify(r.data)).toMatch(/price on request/)
      })

      it("ignores a currency the region does not use", async () => {
        const r = await api.post("/store/carts", { region_id: shop.region.id, currency_code: "jpy" }, { headers, ...ok })
        if (r.status === 200) expect(r.data.cart.currency_code).toBe("hkd")
        else expect(r.status).toBe(400)
      })

      it("rejects a made-up promotion code", async () => {
        const cart = await newCart()
        await addLine(cart.id, { variant_id: variantOf(shop.ring), quantity: 1 })
        const r = await api.post(`/store/carts/${cart.id}/promotions`, { promo_codes: ["FREE100"] }, { headers, ...ok })
        if (r.status === 200) expect(r.data.cart.total).toBe(50000)
      })

      it("will not complete a cart that has no payment", async () => {
        const cart = await newCart()
        await addLine(cart.id, { variant_id: variantOf(shop.ring), quantity: 1 })
        await api.post(`/store/carts/${cart.id}`, { shipping_address: ADDRESS, billing_address: ADDRESS }, { headers })
        await api.post(`/store/carts/${cart.id}/shipping-methods`, { option_id: shop.shippingOption.id }, { headers })
        const r = await api.post(`/store/carts/${cart.id}/complete`, {}, { headers, ...ok })
        expect(r.data.type === "order").toBe(false)
      })

      const checkout = async (cartId: string) => {
        const steps = [
          await api.post(`/store/carts/${cartId}`, { shipping_address: ADDRESS, billing_address: ADDRESS }, { headers, ...ok }),
          await api.post(`/store/carts/${cartId}/shipping-methods`, { option_id: shop.shippingOption.id }, { headers, ...ok }),
        ]
        for (const s of steps) if (s.status !== 200) throw new Error(JSON.stringify(s.data))
        const pc = await api.post("/store/payment-collections", { cart_id: cartId }, { headers, ...ok })
        if (pc.status !== 200) return pc
        await api.post(`/store/payment-collections/${pc.data.payment_collection.id}/payment-sessions`, { provider_id: "pp_system_default" }, { headers, ...ok })
        return api.post(`/store/carts/${cartId}/complete`, {}, { headers, ...ok })
      }

      it("charges the full catalogue price for a completed order", async () => {
        const cart = await newCart()
        await addLine(cart.id, { variant_id: variantOf(shop.ring), quantity: 1 })
        const r = await checkout(cart.id)
        expect(r.data.type).toBe("order")
        expect(r.data.order.total).toBe(50000)
        const pcs = await getContainer().resolve("query").graph({
          entity: "order",
          fields: ["payment_collections.amount", "payment_collections.payments.amount"],
          filters: { id: r.data.order.id },
        })
        expect(Number(pcs.data[0].payment_collections[0].payments[0].amount)).toBe(50000)
      })

      it("does not keep an old, smaller payment when the bag changes after paying", async () => {
        const cart = await newCart()
        await addLine(cart.id, { variant_id: variantOf(shop.ring), quantity: 1 })
        await api.post(`/store/carts/${cart.id}`, { shipping_address: ADDRESS, billing_address: ADDRESS }, { headers })
        await api.post(`/store/carts/${cart.id}/shipping-methods`, { option_id: shop.shippingOption.id }, { headers })
        const pc = await api.post("/store/payment-collections", { cart_id: cart.id }, { headers })
        await api.post(`/store/payment-collections/${pc.data.payment_collection.id}/payment-sessions`, { provider_id: "pp_system_default" }, { headers })
        // Now add a second piece after the payment was set up for one.
        await addLine(cart.id, { variant_id: variantOf(shop.ring), quantity: 1 })
        const r = await api.post(`/store/carts/${cart.id}/complete`, {}, { headers, ...ok })
        if (r.data.type === "order") {
          const { data } = await getContainer().resolve("query").graph({
            entity: "order",
            fields: ["total", "payment_collections.payments.amount"],
            filters: { id: r.data.order.id },
          })
          expect(Number(data[0].payment_collections[0].payments[0].amount)).toBe(Number(data[0].total))
        }
      })

      it("refuses to create an order when the payment was set up for less than the bag", async () => {
        const cart = await newCart()
        await addLine(cart.id, { variant_id: variantOf(shop.ring), quantity: 1 })
        await api.post(`/store/carts/${cart.id}`, { shipping_address: ADDRESS, billing_address: ADDRESS }, { headers })
        await api.post(`/store/carts/${cart.id}/shipping-methods`, { option_id: shop.shippingOption.id }, { headers })
        const pc = await api.post("/store/payment-collections", { cart_id: cart.id }, { headers })
        await api.post(`/store/payment-collections/${pc.data.payment_collection.id}/payment-sessions`, { provider_id: "pp_system_default" }, { headers })
        // A payment left behind at a lower amount, as if a refresh never happened.
        const payments: any = getContainer().resolve(Modules.PAYMENT)
        const [session] = await payments.listPaymentSessions({ payment_collection_id: pc.data.payment_collection.id })
        await payments.updatePaymentCollections(pc.data.payment_collection.id, { amount: 1 })
        await payments.updatePaymentSession({ id: session.id, amount: 1, currency_code: "hkd", data: session.data ?? {} })
        const r = await api.post(`/store/carts/${cart.id}/complete`, {}, { headers, ...ok })
        expect(r.data.type === "order").toBe(false)
        expect(JSON.stringify(r.data)).toMatch(/changed after payment/)
      })

      it("refuses to sell a piece whose price was saved as zero", async () => {
        // As if staff had saved the piece at 0 by mistake.
        await updateProductVariantsWorkflow(getContainer()).run({
          input: { product_variants: [{ id: variantOf(shop.ring), prices: [{ currency_code: "hkd", amount: 0 }] }] },
        })
        const cart = await newCart()
        const added = await addLine(cart.id, { variant_id: variantOf(shop.ring), quantity: 1 })
        if (added.status !== 200) return // refused already when added: also fine
        const r = await checkout(cart.id)
        expect(r.data.type === "order").toBe(false)
        expect(JSON.stringify(r.data)).toMatch(/no price yet|no amount/)
      })

      it("needs the publishable key for the store API", async () => {
        const r = await api.get("/store/products", ok)
        expect(r.status).toBe(400)
      })

      it("still lets a shopper sign in and keep their guest bag", async () => {
        const a = await createCustomer(getContainer(), "guest-then-member@test.local")
        const cart = await newCart()
        const r = await api.post(`/store/carts/${cart.id}/customer`, {}, { headers: { ...headers, authorization: `Bearer ${a.token}` }, ...ok })
        expect(r.status).toBe(200)
        expect(r.data.cart.customer_id).toBe(a.customer.id)
      })

      it("stops an old sign-in token working once the customer signs out", async () => {
        const a = await createCustomer(getContainer(), "leaving@test.local")
        // Backdate the token so it is clearly older than the sign-out.
        const old = jwt.sign({ actor_id: a.customer.id, actor_type: "customer", auth_identity_id: "", app_metadata: {}, iat: Math.floor(Date.now() / 1000) - 60 }, TEST_JWT_SECRET)
        const auth = { ...headers, authorization: `Bearer ${old}` }
        expect((await api.get("/store/customers/me", { headers: auth, ...ok })).status).toBe(200)
        expect((await api.post("/store/customers/me/sign-out", {}, { headers: auth, ...ok })).status).toBe(200)
        expect((await api.get("/store/customers/me", { headers: auth, ...ok })).status).toBe(401)
        expect((await api.get("/store/orders", { headers: auth, ...ok })).status).toBe(401)
        expect((await api.get("/store/customers/me/wishlist", { headers: auth, ...ok })).status).toBe(401)
        // Signing in again afterwards works.
        await new Promise((r) => setTimeout(r, 1100))
        const fresh = jwt.sign({ actor_id: a.customer.id, actor_type: "customer", auth_identity_id: "", app_metadata: {} }, TEST_JWT_SECRET)
        expect((await api.get("/store/customers/me", { headers: { ...headers, authorization: `Bearer ${fresh}` }, ...ok })).status).toBe(200)
      })

      it("does not let one customer take over another customer's cart", async () => {
        const a = await createCustomer(getContainer(), "a@test.local")
        const b = await createCustomer(getContainer(), "b@test.local")
        const cart = (await api.post("/store/carts", { region_id: shop.region.id }, { headers: { ...headers, authorization: `Bearer ${a.token}` } })).data.cart
        expect(cart.customer_id).toBe(a.customer.id)
        const r = await api.post(`/store/carts/${cart.id}/customer`, {}, { headers: { ...headers, authorization: `Bearer ${b.token}` }, ...ok })
        expect(r.status).not.toBe(200)
      })
    })
  },
})
