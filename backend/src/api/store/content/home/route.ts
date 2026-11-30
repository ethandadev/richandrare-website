import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { CONTENT_MODULE } from "../../../../modules/content"
import type ContentModuleService from "../../../../modules/content/service"
import { translate } from "../../../../lib/locale"

/** Everything the home page needs that is not a product: hero, collection stories, press, boutiques, settings. */
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const content: ContentModuleService = req.scope.resolve(CONTENT_MODULE)
  const now = new Date()
  const [slides, stories, press, boutiques, settings] = await Promise.all([
    content.listHeroSlides({ is_active: true }, { order: { rank: "ASC" } }),
    content.listCollectionStories({}, { order: { rank: "ASC" } }),
    content.listPressItems({ is_active: true }, { order: { rank: "ASC" } }),
    content.listBoutiques({ is_active: true }, { order: { rank: "ASC" } }),
    content.listSiteSettings({ is_public: true }),
  ])
  const live = slides.filter(
    (s) => (!s.starts_at || new Date(s.starts_at) <= now) && (!s.ends_at || new Date(s.ends_at) > now)
  )
  await translate(req, [...live, ...stories, ...press, ...boutiques, ...settings])
  res.setHeader("Cache-Control", "public, max-age=60, stale-while-revalidate=300")
  res.json({
    hero_slides: live,
    collection_stories: stories,
    press,
    boutiques,
    settings: Object.fromEntries(settings.map((s) => [s.key, s.value])),
  })
}
