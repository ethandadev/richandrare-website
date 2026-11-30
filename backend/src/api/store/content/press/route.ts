import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { CONTENT_MODULE } from "../../../../modules/content"
import type ContentModuleService from "../../../../modules/content/service"
import { translate } from "../../../../lib/locale"

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const content: ContentModuleService = req.scope.resolve(CONTENT_MODULE)
  const press = await content.listPressItems({ is_active: true }, { order: { rank: "ASC" } })
  await translate(req, press)
  res.json({ press })
}
