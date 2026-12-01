import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { updateInventoryItemsWorkflow } from "@medusajs/medusa/core-flows"

/**
 * Names each stock item after its piece and code ("Collector ring RR-13532", "Collector ring RR-13532, size 52"),
 * since several pieces share a title. Medusa names them after the
 * variant, which is "Standard" for every one-size piece. Returns how many changed.
 */
export async function nameInventoryItems(container: MedusaContainer, productIds: string[]): Promise<number> {
  if (!productIds.length) return 0
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({
    entity: "product_variant",
    fields: [
      "sku",
      "options.value",
      "options.option.title",
      "product.title",
      "inventory_items.inventory_item_id",
      "inventory_items.inventory.title",
      "inventory_items.inventory.description",
    ],
    filters: { product_id: productIds },
  })
  const updates: { id: string; title: string; description: string }[] = []
  for (const v of data as any[]) {
    const productTitle: string | undefined = v.product?.title
    if (!productTitle) continue
    const size = v.options?.find((o: any) => o.option?.title === "Size")?.value
    const named = v.sku ? `${productTitle} ${v.sku}` : productTitle
    const title = size ? `${named}, size ${size}` : named
    for (const link of v.inventory_items ?? []) {
      const inv = link.inventory
      if (link.inventory_item_id && (inv?.title !== title || inv?.description !== productTitle)) {
        updates.push({ id: link.inventory_item_id, title, description: productTitle })
      }
    }
  }
  for (let i = 0; i < updates.length; i += 100) {
    await updateInventoryItemsWorkflow(container).run({ input: { updates: updates.slice(i, i + 100) } })
  }
  return updates.length
}
