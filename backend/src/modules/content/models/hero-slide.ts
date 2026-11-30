import { model } from "@medusajs/framework/utils"

const HeroSlide = model.define("hero_slide", {
  id: model.id({ prefix: "hero" }).primaryKey(),
  image_url: model.text(),
  mobile_image_url: model.text().nullable(),
  alt: model.text().translatable().default(""),
  title: model.text().translatable().default(""),
  text: model.text().translatable().nullable(),
  button_label: model.text().translatable().nullable(),
  link: model.text().nullable(),
  // Colour of the words over the picture.
  tone: model.enum(["light", "dark"]).default("light"),
  is_placeholder: model.boolean().default(false),
  is_active: model.boolean().default(true),
  rank: model.number().default(0),
  starts_at: model.dateTime().nullable(),
  ends_at: model.dateTime().nullable(),
})

export default HeroSlide
