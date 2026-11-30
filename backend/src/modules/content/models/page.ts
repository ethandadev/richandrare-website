import { model } from "@medusajs/framework/utils"

/** Editable text pages: about, legal, delivery, care, FAQ, size guide. Body is Markdown. */
const Page = model.define("page", {
  id: model.id({ prefix: "page" }).primaryKey(),
  handle: model.text().unique(),
  title: model.text().translatable(),
  body: model.text().translatable().default(""),
  seo_description: model.text().translatable().nullable(),
  is_published: model.boolean().default(false),
  footer_group: model.enum(["service", "house", "legal", "none"]).default("none"),
  rank: model.number().default(0),
})

export default Page
