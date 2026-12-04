import type { ExecArgs } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { CONTENT_MODULE } from "../modules/content"

/** Adds an empty business registration number setting. Staff fill it in; the footer shows it once it has a value. */
export default async function businessRegistrationNo({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const content: any = container.resolve(CONTENT_MODULE)
  const rows = await content.listSiteSettings({ key: "business_registration_no" })
  if (rows.length) return logger.info("Business registration number setting already there")
  await content.createSiteSettings([{
    key: "business_registration_no",
    label: "Hong Kong business registration number (shown in the footer; leave empty to hide)",
    value: "",
    is_public: true,
  }])
  logger.info("Business registration number setting added")
}
