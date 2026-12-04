import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { MedusaError } from "@medusajs/framework/utils"
import { CONTENT_MODULE } from "../../../../../modules/content"
import type ContentModuleService from "../../../../../modules/content/service"
import { translate } from "../../../../../lib/locale"

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const content: ContentModuleService = req.scope.resolve(CONTENT_MODULE)
  const handle = String(req.params.handle).slice(0, 100)
  const [page] = await content.listPages({ handle, is_published: true }, { take: 1 })
  if (!page) throw new MedusaError(MedusaError.Types.NOT_FOUND, "Page not found")
  await translate(req, [page])
  // The staff-only review flag is not part of the public page.
  const { needs_review: _needsReview, ...publicPage } = page as typeof page & { needs_review?: boolean }
  res.json({ page: publicPage })
}
