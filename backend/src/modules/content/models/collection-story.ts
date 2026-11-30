import { model } from "@medusajs/framework/utils"

/** Banner and short story for a product collection, keyed by the collection handle. */
const CollectionStory = model.define("collection_story", {
  id: model.id({ prefix: "cstory" }).primaryKey(),
  collection_handle: model.text().unique(),
  family: model.enum(["rich", "rare"]).default("rich"),
  banner_url: model.text().nullable(),
  thumbnail_url: model.text().nullable(),
  story: model.text().translatable().default(""),
  is_placeholder: model.boolean().default(true),
  rank: model.number().default(0),
})

export default CollectionStory
