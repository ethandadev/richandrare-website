import {
  addToCartWorkflow,
  completeCartWorkflow,
  updateLineItemInCartWorkflow,
} from "@medusajs/medusa/core-flows"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import {
  assertNotFree,
  assertNotSamplePrice,
  assertPaymentMatchesTotal,
  assertQuantity,
  assertRealPayment,
  assertRingSize,
  assertSellableOnline,
  MAX_QTY_PER_LINE,
} from "../../lib/cart-rules"

async function piecesByVariant(container: any, variantIds: string[]) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({
    entity: "product_variant",
    fields: ["id", "product.title", "product.metadata", "product.piece.price_on_request", "product.categories.handle", "product.variants.id"],
    filters: { id: variantIds },
  })
  return new Map<string, any>(data.map((v: any) => [v.id, v]))
}

async function cartLines(container: any, cartId: string) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({
    entity: "cart",
    fields: ["id", "items.id", "items.variant_id", "items.quantity"],
    filters: { id: cartId },
  })
  return (data[0]?.items ?? []) as { id: string; variant_id: string | null; quantity: number }[]
}

addToCartWorkflow.hooks.validate(async ({ input }, { container }) => {
  const items = (input as any).items ?? []
  for (const item of items) assertQuantity(item.quantity)

  const variantIds = items.map((i: any) => i.variant_id).filter(Boolean)
  if (!variantIds.length) return
  const variants = await piecesByVariant(container, variantIds)
  for (const item of items) {
    const v = item.variant_id ? variants.get(item.variant_id) : undefined
    if (v) assertRingSize(v.product?.title ?? "This piece", v.product, item?.metadata)
  }
  for (const id of variantIds) {
    const v = variants.get(id)
    assertSellableOnline(v?.product?.title ?? "This piece", v?.product?.piece)
    assertNotSamplePrice(v?.product?.title ?? "This piece", v?.product?.metadata)
  }

  // Adding the same piece again increases the existing line, so check the sum.
  const lines = await cartLines(container, (input as any).cart_id)
  for (const item of items) {
    const existing = lines.filter((l) => l.variant_id === item.variant_id).reduce((s, l) => s + Number(l.quantity), 0)
    if (existing + Number(item.quantity) > MAX_QTY_PER_LINE) assertQuantity(existing + Number(item.quantity))
  }
})

updateLineItemInCartWorkflow.hooks.validate(async ({ input }) => {
  const q = (input as any).update?.quantity
  if (q !== undefined) assertQuantity(q, { allowZero: true })
})

completeCartWorkflow.hooks.validate(async ({ input, cart: snapshot }, { container }) => {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({
    entity: "cart",
    fields: [
      "id",
      "items.quantity",
      "items.variant_id",
      "items.metadata",
      "payment_collection.payment_sessions.provider_id",
      "payment_collection.payment_sessions.amount",
      "payment_collection.payment_sessions.currency_code",
      "payment_collection.payment_sessions.status",
    ],
    filters: { id: (input as any).id },
  })
  const cart = data[0]
  if (!cart) return
  assertRealPayment((cart.payment_collection?.payment_sessions ?? []).map((s: any) => s.provider_id))

  // The order is built from this snapshot, so the payment must cover exactly its total.
  const snap = snapshot as any
  assertNotFree({ total: snap?.total, items: snap?.items })
  assertPaymentMatchesTotal({
    total: snap?.total,
    currency_code: snap?.currency_code,
    payment_collection: snap?.payment_collection
      ? { ...snap.payment_collection, payment_sessions: cart.payment_collection?.payment_sessions ?? [] }
      : null,
  })

  // Re-check at payment time: a piece may have been switched to price on request after it was added.
  for (const item of cart.items ?? []) if (item) assertQuantity(item.quantity)
  const variantIds = (cart.items ?? []).map((i: any) => i.variant_id).filter(Boolean)
  if (variantIds.length) {
    const variants = await piecesByVariant(container, variantIds)
    for (const id of variantIds) {
      const v = variants.get(id)
      assertSellableOnline(v?.product?.title ?? "This piece", v?.product?.piece)
      assertNotSamplePrice(v?.product?.title ?? "This piece", v?.product?.metadata)
    }
    for (const item of cart.items ?? []) {
      const v = item?.variant_id ? variants.get(item.variant_id) : undefined
      if (v) assertRingSize(v.product?.title ?? "This piece", v.product, item?.metadata)
    }
  }
})
