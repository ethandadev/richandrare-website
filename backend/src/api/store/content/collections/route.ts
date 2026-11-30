import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { CONTENT_MODULE } from "../../../../modules/content"
import type ContentModuleService from "../../../../modules/content/service"
import { translate } from "../../../../lib/locale"

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const content: ContentModuleService = req.scope.resolve(CONTENT_MODULE)
  const stories = await content.listCollectionStories({}, { order: { rank: "ASC" } })
  await translate(req, stories)
  res.json({ collection_stories: stories })
}
