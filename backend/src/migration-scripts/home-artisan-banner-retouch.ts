import fs from "fs"
import path from "path"
import type { ExecArgs } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"
import { CONTENT_MODULE } from "../modules/content"
import { revalidateStorefront } from "../lib/revalidate"

/**
 * The seeded Artisan picture had faint leftover marks and a dark speck on its pale ground, which showed
 * now that the picture runs edge to edge on the home page. This swaps in the cleaned file, only where the
 * story still has the seeded picture (a picture staff uploaded in the admin is left alone).
 */
export default async function homeArtisanBannerRetouch({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const content: any = container.resolve(CONTENT_MODULE)
  const files = container.resolve(Modules.FILE)
  const stories = await content.listCollectionStories({ collection_handle: "artisan" })
  const targets = stories.filter((s: any) => /banner_artisan/.test(s.banner_url ?? ""))
  if (targets.length) {
    const [file] = await files.createFiles([{
      filename: "site/banner_artisan_clean.webp", mimeType: "image/webp", access: "public",
      content: fs.readFileSync(path.join(__dirname, "..", "scripts", "data", "site", "banner_artisan.webp")).toString("base64"),
    } as any])
    for (const s of targets) await content.updateCollectionStories({ id: s.id, banner_url: file.url })
  }
  await revalidateStorefront(["content"])
  logger.info(`Artisan picture: cleaned on ${targets.length} story(ies)`)
}
