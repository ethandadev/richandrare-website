import type { ExecArgs } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { CONTENT_MODULE } from "../modules/content"
import { revalidateStorefront } from "../lib/revalidate"

const URL = "https://www.facebook.com/richandrarejewellery/"

/** Fills the Facebook link with the shop's page when it is still empty. A value staff already typed is left alone. */
export default async function footerFacebookUrl({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const content: any = container.resolve(CONTENT_MODULE)
  const rows = await content.listSiteSettings({ key: "facebook" })
  if (!rows.length) {
    await content.createSiteSettings([{ key: "facebook", label: "Facebook link (leave empty to hide)", value: URL, is_public: true }])
  } else if (!String(rows[0].value ?? "").trim()) {
    await content.updateSiteSettings({ id: rows[0].id, value: URL })
  } else return logger.info("Facebook link already set")
  await revalidateStorefront(["content"])
  logger.info("Facebook link set to the shop page")
}
