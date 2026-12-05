import fs from "fs"
import path from "path"
import type { ExecArgs } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"
import { CONTENT_MODULE } from "../modules/content"
import { revalidateStorefront } from "../lib/revalidate"

/**
 * Banner and menu picture for the Lite collection (Ethan, 2026-12-05): real Lite necklace photos on white.
 * Runs once, with `medusa db:migrate`. A picture staff already uploaded under Website > Collections is left alone.
 */
export default async function liteCollectionPictures({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const content: any = container.resolve(CONTENT_MODULE)
  const files = container.resolve(Modules.FILE)

  const [story] = await content.listCollectionStories({ collection_handle: "lite" })
  if (!story) return logger.info("Lite pictures: no Lite collection here")

  const dir = path.join(__dirname, "..", "scripts", "data", "site")
  const upload = async (name: string, as: string) => {
    const [file] = await files.createFiles([
      { filename: as, mimeType: "image/webp", content: fs.readFileSync(path.join(dir, name)).toString("base64"), access: "public" } as any,
    ])
    return file.url
  }
  const patch: Record<string, unknown> = { id: story.id }
  if (!story.banner_url || story.is_placeholder) patch.banner_url = await upload("banner_lite.webp", "site/banner-lite.webp")
  if (!story.thumbnail_url || story.is_placeholder) patch.thumbnail_url = await upload("thumb_lite.webp", "site/thumb-lite.webp")
  if (Object.keys(patch).length === 1) return logger.info("Lite pictures: staff pictures already in place")
  patch.is_placeholder = false
  await content.updateCollectionStories(patch)
  await revalidateStorefront(["content", "collections"])
  logger.info("Lite pictures added")
}
