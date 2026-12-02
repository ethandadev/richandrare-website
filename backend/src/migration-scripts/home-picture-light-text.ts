import type { ExecArgs } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { CONTENT_MODULE } from "../modules/content"
import { revalidateStorefront } from "../lib/revalidate"

/**
 * The Shanghai rooftop picture is a night scene, so its text and the header over it must be light.
 * The first version of the swap set them to dark, which put dark text on a dark picture.
 * Fixes shops that already ran it; staff can still switch the tone per slide in the admin.
 */
export default async function homePictureLightText({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const content: any = container.resolve(CONTENT_MODULE)
  const slides = await content.listHeroSlides({})
  const targets = slides.filter((s: any) => /hero-shanghai-cubs/.test(s.image_url ?? "") && s.tone !== "light")
  for (const s of targets) await content.updateHeroSlides({ id: s.id, tone: "light" })
  if (targets.length) await revalidateStorefront(["content"])
  logger.info(`Home picture: light text set on ${targets.length} slide(s)`)
}
