import { model } from "@medusajs/framework/utils"

/** Short site-wide texts and contact details staff can change: tagline, duties notice, phone numbers. */
const SiteSetting = model.define("site_setting", {
  id: model.id({ prefix: "set" }).primaryKey(),
  key: model.text().unique(),
  label: model.text(),
  value: model.text().translatable().default(""),
  is_public: model.boolean().default(true),
})

export default SiteSetting
