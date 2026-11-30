import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { CONTENT_MODULE } from "../../../../modules/content"
import type ContentModuleService from "../../../../modules/content/service"
import { translate } from "../../../../lib/locale"

/** Titles and handles of published pages, for the footer. */
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const content: ContentModuleService = req.scope.resolve(CONTENT_MODULE)
  const pages = await content.listPages(
    { is_published: true },
    { select: ["id", "handle", "title", "footer_group", "rank"], order: { rank: "ASC" } }
  )
  await translate(req, pages)
  res.json({ pages })
}
