import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { CONTENT_MODULE } from "../../../../modules/content"
import type ContentModuleService from "../../../../modules/content/service"
import { translate } from "../../../../lib/locale"

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const content: ContentModuleService = req.scope.resolve(CONTENT_MODULE)
  const settings = await content.listSiteSettings({ is_public: true })
  await translate(req, settings)
  res.json({ settings: Object.fromEntries(settings.map((s) => [s.key, s.value])) })
}
