import type { ExecArgs } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { CONTENT_MODULE } from "../modules/content"
import { STAFF_NOTIFY_SETTING } from "../lib/email/send"

/** Adds the staff order-email list as a setting staff can edit, starting with the two current recipients. Never shown on the public site. */
export default async function staffNotifyEmails({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const content: any = container.resolve(CONTENT_MODULE)
  const rows = await content.listSiteSettings({ key: STAFF_NOTIFY_SETTING })
  if (rows.length) return logger.info("Staff notification list already there")
  await content.createSiteSettings([{
    key: STAFF_NOTIFY_SETTING,
    label: "Staff order and appointment emails (separate addresses with commas)",
    value: "biubiu912@gmail.com, ethan@ethandadev.com",
    is_public: false,
  }])
  logger.info("Staff notification list added")
}
