import { ExecArgs } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, ProductStatus } from "@medusajs/framework/utils"
import { updateProductsWorkflow } from "@medusajs/medusa/core-flows"
import { STAFF_MODULE } from "../modules/staff"
import { revalidateStorefront } from "../lib/revalidate"

/**
 * Takes pieces that have no price off the storefront without deleting anything.
 * A piece counts as unpriced when none of its variants has an HKD price above zero, or when its price is
 * a seeded sample price (metadata.sample_price, which the catalogue import clears once a real price is set).
 * It is set to draft and marked metadata.hidden_no_price, so it stays in the admin with its photos,
 * names and translations, and can be priced and published there.
 *
 *   npx medusa exec ./src/scripts/hide-unpriced.ts dry-run   # list only
 *   npx medusa exec ./src/scripts/hide-unpriced.ts           # hide unpriced pieces
 *   npx medusa exec ./src/scripts/hide-unpriced.ts restore   # publish hidden pieces that now have a price
 *
 * Safe to run more than once. Pieces a person set to draft for another reason are left alone.
 */
export default async function hideUnpriced({ container, args }: ExecArgs) {
  const words = args ?? []
  const dryRun = words.includes("dry-run")
  const restore = words.includes("restore")
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)

  const { data: products } = await query.graph({
    entity: "product",
    fields: ["id", "handle", "status", "metadata", "variants.id", "variants.prices.amount", "variants.prices.currency_code"],
    pagination: { take: 5000 },
  })
  // A seeded test price (metadata.sample_price) is not a real price.
  const priced = (p: any) =>
    p.metadata?.sample_price !== true &&
    (p.variants ?? []).some((v: any) => (v.prices ?? []).some((x: any) => x.currency_code === "hkd" && Number(x.amount) > 0))

  const todo = restore
    ? products.filter((p: any) => p.metadata?.hidden_no_price && p.status === ProductStatus.DRAFT && priced(p))
    : products.filter((p: any) => p.status === ProductStatus.PUBLISHED && !priced(p))
  const verb = restore ? "publish" : "hide"
  logger.info(`${todo.length} of ${products.length} pieces to ${verb}${dryRun ? " (dry run)" : ""}`)
  if (dryRun || !todo.length) return

  for (let i = 0; i < todo.length; i += 50) {
    const batch = todo.slice(i, i + 50)
    await updateProductsWorkflow(container).run({
      input: {
        selector: { id: batch.map((p: any) => p.id) },
        update: { status: restore ? ProductStatus.PUBLISHED : ProductStatus.DRAFT },
      },
    })
    // Metadata differs per piece, so it is written one by one.
    for (const p of batch) {
      const metadata = { ...(p.metadata ?? {}) }
      if (restore) delete metadata.hidden_no_price
      else metadata.hidden_no_price = true
      await updateProductsWorkflow(container).run({ input: { selector: { id: p.id }, update: { metadata } } })
    }
  }

  const staff: any = container.resolve(STAFF_MODULE)
  await staff.createAuditEntries({
    actor_email: "hide-unpriced script",
    method: "SCRIPT",
    path: "hide-unpriced",
    status: 200,
    allowed: true,
    summary: { [restore ? "published" : "hidden"]: todo.length, total: products.length },
  })
  await revalidateStorefront(["products"])
  logger.info(`${todo.length} piece(s) ${restore ? "published" : "set to draft"}`)
}
