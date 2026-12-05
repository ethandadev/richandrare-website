import fs from "fs"
import path from "path"
import type { ExecArgs } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"
import { CONTENT_MODULE } from "../modules/content"
import { revalidateStorefront } from "../lib/revalidate"

/**
 * Biubiu (2026-12-05): the tiger cubs' outlines in the hero painting were ragged with a dark halo. The loops are
 * re-rendered with a smoother cut-out edge, fine short fur wisps and the halo removed; nothing else in the picture changed.
 * The upright phone clip and still always swap; the wide clip and still swap when the build carries them.
 * Only a slide that still holds our previous 60 fps files changes, so a clip staff uploaded in the admin is left alone.
 */
export default async function homeHeroTigerEdges({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const content: any = container.resolve(CONTENT_MODULE)
  const files = container.resolve(Modules.FILE)
  const dir = path.join(__dirname, "..", "scripts", "data", "site")
  const has = (name: string) => fs.existsSync(path.join(dir, name))
  const upload = async (name: string, as: string, mimeType: string) => {
    const [file] = await files.createFiles([{ filename: as, mimeType, content: fs.readFileSync(path.join(dir, name)).toString("base64"), access: "public" } as any])
    return file.url
  }

  const slides = await content.listHeroSlides({})
  const targets = slides.filter((s: any) => /hero-60-loop/.test(s.video_url ?? "") || /hero-60-loop/.test(s.mobile_video_url ?? ""))
  if (!targets.length) return logger.info("Tiger edges: no hero slide holds the earlier 60 fps loop")

  const patch: Record<string, string> = {}
  patch.mobile_video_url = await upload("hero_loop_mobile_new.mp4", "site/hero-edges-loop-mobile.mp4", "video/mp4")
  patch.mobile_image_url = await upload("hero_loop_poster_portrait_new.webp", "site/hero-edges-loop-upright.webp", "image/webp")
  if (has("hero_loop_1080_new.mp4") && has("hero_loop_poster_new.webp")) {
    patch.video_url = await upload("hero_loop_1080_new.mp4", "site/hero-edges-loop-1080.mp4", "video/mp4")
    patch.image_url = await upload("hero_loop_poster_new.webp", "site/hero-edges-loop.webp", "image/webp")
  }
  for (const s of targets) await content.updateHeroSlides({ id: s.id, ...patch })
  await revalidateStorefront(["content"])
  logger.info(`Tiger edges: ${targets.length} hero slide(s) updated (${Object.keys(patch).length} files)`)
}
