import { model } from "@medusajs/framework/utils"

const Boutique = model.define("boutique", {
  id: model.id({ prefix: "btq" }).primaryKey(),
  handle: model.text().unique(),
  name: model.text().translatable(),
  address: model.text().translatable(),
  hours: model.text().translatable(),
  phone: model.text().nullable(),
  contact_name: model.text().translatable().nullable(),
  contact_phone: model.text().nullable(),
  email: model.text().nullable(),
  map_url: model.text().nullable(),
  image_url: model.text().nullable(),
  accepts_pickup: model.boolean().default(false),
  is_active: model.boolean().default(true),
  rank: model.number().default(0),
})

export default Boutique
