import { model } from "@medusajs/framework/utils"

const PressItem = model.define("press_item", {
  id: model.id({ prefix: "press" }).primaryKey(),
  publication: model.text(),
  title: model.text().translatable().default(""),
  published_on: model.dateTime().nullable(),
  url: model.text().nullable(),
  image_url: model.text().nullable(),
  is_active: model.boolean().default(true),
  rank: model.number().default(0),
})

export default PressItem
