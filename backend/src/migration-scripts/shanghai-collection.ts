import type { ExecArgs } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { CONTENT_MODULE } from "../modules/content"
import { revalidateStorefront } from "../lib/revalidate"

/**
 * The Shanghai boutique takes collection orders and shows the shop's email, like Hong Kong (Ethan, 2026-12-04).
 * Runs once, with `medusa db:migrate`. An email staff already typed is left alone.
 */
export default async function shanghaiCollection({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const content: any = container.resolve(CONTENT_MODULE)
  const [shanghai] = await content.listBoutiques({ handle: "shanghai" })
  if (!shanghai) return logger.info("Shanghai collection: no Shanghai boutique here")
  await content.updateBoutiques([{ id: shanghai.id, accepts_pickup: true, ...(shanghai.email ? {} : { email: "cs@richandrare.com" }) }])
  await revalidateStorefront(["content"])
  logger.info("Shanghai boutique now takes collection orders")
}
