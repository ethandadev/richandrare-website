import fs from "fs"
import path from "path"
import type { ExecArgs } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"
import { CONTENT_MODULE } from "../modules/content"
import { revalidateStorefront } from "../lib/revalidate"

/**
 * The wide (desktop) hero loop and still with the refined tiger edges, the same fix the phone clip got in
 * home-hero-tiger-edges (smoother cut-out, fine wisps, no dark halo). Only a slide that still holds our earlier
 * 60 fps wide loop changes, so a clip staff uploaded in the admin is left alone.
 */
export default async function homeHeroTigerEdgesDesktop({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const content: any = container.resolve(CONTENT_MODULE)
  const files = container.resolve(Modules.FILE)
  const dir = path.join(__dirname, "..", "scripts", "data", "site")
  const upload = async (name: string, as: string, mimeType: string) => {
    const [file] = await files.createFiles([{ filename: as, mimeType, content: fs.readFileSync(path.join(dir, name)).toString("base64"), access: "public" } as any])
    return file.url
  }

  const slides = await content.listHeroSlides({})
  const targets = slides.filter((s: any) => /hero-60-loop-1080/.test(s.video_url ?? ""))
  if (!targets.length) return logger.info("Tiger edges (wide): no hero slide holds the earlier 60 fps wide loop")
  const video_url = await upload("hero_loop_1080_new.mp4", "site/hero-edges-loop-1080.mp4", "video/mp4")
  const image_url = await upload("hero_loop_poster_new.webp", "site/hero-edges-loop.webp", "image/webp")
  for (const s of targets) await content.updateHeroSlides({ id: s.id, video_url, image_url })
  await revalidateStorefront(["content"])
  logger.info(`Tiger edges (wide): ${targets.length} hero slide(s) updated`)
}
