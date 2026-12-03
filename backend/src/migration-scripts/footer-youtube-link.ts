import type { ExecArgs } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { CONTENT_MODULE } from "../modules/content"
import { revalidateStorefront } from "../lib/revalidate"

const URL = "https://www.youtube.com/@RichandRareJewellery/"

/** Adds the YouTube channel link to the footer settings, or fills it when empty. A value staff typed is kept. */
export default async function footerYoutubeLink({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const content: any = container.resolve(CONTENT_MODULE)
  const rows = await content.listSiteSettings({ key: "youtube" })
  if (!rows.length) {
    await content.createSiteSettings([{ key: "youtube", label: "YouTube link (leave empty to hide)", value: URL, is_public: true }])
  } else if (!String(rows[0].value ?? "").trim()) {
    await content.updateSiteSettings({ id: rows[0].id, value: URL })
  } else return logger.info("YouTube link already set")
  await revalidateStorefront(["content"])
  logger.info("YouTube link set")
}
