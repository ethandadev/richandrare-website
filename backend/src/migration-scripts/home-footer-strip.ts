import fs from "fs"
import path from "path"
import type { ExecArgs } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"
import { CONTENT_MODULE } from "../modules/content"
import { revalidateStorefront } from "../lib/revalidate"

/**
 * The seasonal rooftop strip across the top of the footer: two clips, two stills and an on/off switch, all
 * editable under Website > Texts and contacts. Settings that already exist are left alone.
 */
export default async function homeFooterStrip({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const content: any = container.resolve(CONTENT_MODULE)
  const files = container.resolve(Modules.FILE)
  const dir = path.join(__dirname, "..", "scripts", "data", "site")
  const upload = async (name: string, mimeType: string) => {
    const [file] = await files.createFiles([{ filename: `site/${name}`, mimeType, content: fs.readFileSync(path.join(dir, name)).toString("base64"), access: "public" } as any])
    return file.url
  }
  const wanted: { key: string; label: string; value: () => Promise<string> }[] = [
    { key: "footer_strip", label: "Rooftop strip above the footer (on or off)", value: async () => "on" },
    { key: "footer_strip_video", label: "Footer strip clip, wide screens", value: () => upload("footer_strip.mp4", "video/mp4") },
    { key: "footer_strip_video_mobile", label: "Footer strip clip, phones", value: () => upload("footer_strip_phone.mp4", "video/mp4") },
    { key: "footer_strip_image", label: "Footer strip still, wide screens", value: () => upload("footer_strip_poster.webp", "image/webp") },
    { key: "footer_strip_image_mobile", label: "Footer strip still, phones", value: () => upload("footer_strip_poster_phone.webp", "image/webp") },
  ]
  let added = 0
  for (const w of wanted) {
    const [exists] = await content.listSiteSettings({ key: w.key })
    if (exists) continue
    await content.createSiteSettings([{ key: w.key, label: w.label, value: await w.value(), is_public: true }])
    added++
  }
  await revalidateStorefront(["content"])
  logger.info(`Footer strip: ${added} setting(s) added`)
}
