import fs from "fs"
import path from "path"
import type { ExecArgs } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"
import { CONTENT_MODULE } from "../modules/content"
import { revalidateStorefront } from "../lib/revalidate"

/**
 * Adds the seasonal gifts band under the home "Selected pieces": two clips and two stills, plus an
 * on/off switch, all editable under Website > Texts and contacts. Settings that already exist are
 * left alone, so anything staff changed stays.
 */
export default async function homeGiftsBand({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const content: any = container.resolve(CONTENT_MODULE)
  const files = container.resolve(Modules.FILE)
  const dir = path.join(__dirname, "..", "scripts", "data", "site")
  const upload = async (name: string, mimeType: string) => {
    const [file] = await files.createFiles([{ filename: `site/${name}`, mimeType, content: fs.readFileSync(path.join(dir, name)).toString("base64"), access: "public" } as any])
    return file.url
  }
  const wanted: { key: string; label: string; value: () => Promise<string> | string }[] = [
    { key: "gifts_band", label: "Gifts band under the home pieces (on or off)", value: "on" },
    { key: "gifts_band_video", label: "Gifts band clip, wide screens", value: () => upload("gifts_band.mp4", "video/mp4") },
    { key: "gifts_band_video_mobile", label: "Gifts band clip, phones", value: () => upload("gifts_band_phone.mp4", "video/mp4") },
    { key: "gifts_band_image", label: "Gifts band still, wide screens", value: () => upload("gifts_band_poster.webp", "image/webp") },
    { key: "gifts_band_image_mobile", label: "Gifts band still, phones", value: () => upload("gifts_band_poster_phone.webp", "image/webp") },
  ].map((w) => ({ ...w, value: w.value as any }))
  let added = 0
  for (const w of wanted) {
    const [exists] = await content.listSiteSettings({ key: w.key })
    if (exists) continue
    const value = typeof w.value === "function" ? await (w.value as any)() : w.value
    await content.createSiteSettings([{ key: w.key, label: w.label, value, is_public: true }])
    added++
  }
  await revalidateStorefront(["content"])
  logger.info(`Gifts band: ${added} setting(s) added`)
}
