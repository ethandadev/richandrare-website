import type { ExecArgs } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { CONTENT_MODULE } from "../modules/content"
import { revalidateStorefront } from "../lib/revalidate"

/** Adds an empty Facebook link setting to shops seeded earlier. Staff fill it in under Website > Texts and contacts; empty hides the icon. */
export default async function footerFacebookLink({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const content: any = container.resolve(CONTENT_MODULE)
  const rows = await content.listSiteSettings({ key: "facebook" })
  if (rows.length) return logger.info("Facebook link setting already there")
  await content.createSiteSettings([{ key: "facebook", label: "Facebook link (leave empty to hide)", value: "", is_public: true }])
  await revalidateStorefront(["content"])
  logger.info("Facebook link setting added (empty)")
}
