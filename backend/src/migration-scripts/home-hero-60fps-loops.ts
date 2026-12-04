import fs from "fs"
import path from "path"
import type { ExecArgs } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"
import { CONTENT_MODULE } from "../modules/content"
import { revalidateStorefront } from "../lib/revalidate"

/**
 * Swaps in the sharper 60 fps cut of the oil-painting tiger loop (wide) and its upright phone clip, with matching stills.
 * Only a slide that still holds one of our earlier loop files changes, so a clip that staff uploaded in the admin is left alone.
 */
export default async function homeHero60fpsLoops({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const content: any = container.resolve(CONTENT_MODULE)
  const files = container.resolve(Modules.FILE)
  const dir = path.join(__dirname, "..", "scripts", "data", "site")
  const upload = async (name: string, as: string, mimeType: string) => {
    const [file] = await files.createFiles([{ filename: as, mimeType, content: fs.readFileSync(path.join(dir, name)).toString("base64"), access: "public" } as any])
    return file.url
  }

  const slides = await content.listHeroSlides({})
  const targets = slides.filter((s: any) => /hero-oil-loop-|hero_loop_1080/.test(s.video_url ?? ""))
  if (targets.length) {
    const image_url = await upload("hero_loop_poster.webp", "site/hero-60-loop.webp", "image/webp")
    const mobile_image_url = await upload("hero_loop_poster_portrait.webp", "site/hero-60-loop-upright.webp", "image/webp")
    const video_url = await upload("hero_loop_1080.mp4", "site/hero-60-loop-1080.mp4", "video/mp4")
    const mobile_video_url = await upload("hero_loop_mobile.mp4", "site/hero-60-loop-mobile.mp4", "video/mp4")
    for (const s of targets) await content.updateHeroSlides({ id: s.id, image_url, mobile_image_url, video_url, mobile_video_url })
  }
  await revalidateStorefront(["content"])
  logger.info(`60 fps hero loops: ${targets.length} hero slide(s)`)
}
