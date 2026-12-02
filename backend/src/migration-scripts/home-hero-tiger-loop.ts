import fs from "fs"
import path from "path"
import type { ExecArgs } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"
import { CONTENT_MODULE } from "../modules/content"
import { HERO_ALT } from "../scripts/data/site-content"
import { revalidateStorefront } from "../lib/revalidate"

/**
 * Puts Ethan's watercolour tiger loop on the home picture of a shop seeded earlier (new shops get it
 * from the seed), and adds the Instagram and Xiaohongshu links to the footer settings.
 *
 * Only a slide that still shows a seeded picture changes, so a picture or clip that staff uploaded in
 * the admin is left alone. Links already filled in are not overwritten.
 */
export default async function homeHeroTigerLoop({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const content: any = container.resolve(CONTENT_MODULE)
  const translation: any = container.resolve(Modules.TRANSLATION)
  const files = container.resolve(Modules.FILE)
  const dir = path.join(__dirname, "..", "scripts", "data", "site")
  const upload = async (name: string, as: string, mimeType: string) => {
    const [file] = await files.createFiles([{ filename: as, mimeType, content: fs.readFileSync(path.join(dir, name)).toString("base64"), access: "public" } as any])
    return file.url
  }

  const slides = await content.listHeroSlides({})
  const targets = slides.filter((s: any) => !s.video_url && (s.is_placeholder || /hero_desktop|hero-shanghai-cubs/.test(s.image_url ?? "")))
  if (targets.length) {
    // New file names so Cloudflare and browsers don't keep the old picture.
    const image_url = await upload("hero_loop_poster.webp", "site/hero-tiger-loop.webp", "image/webp")
    const mobile_image_url = await upload("hero_loop_poster_portrait.webp", "site/hero-tiger-loop-upright.webp", "image/webp")
    const video_url = await upload("hero_loop_1080.mp4", "site/hero-tiger-loop-1080.mp4", "video/mp4")
    const mobile_video_url = await upload("hero_loop_720.mp4", "site/hero-tiger-loop-720.mp4", "video/mp4")
    for (const s of targets) {
      await content.updateHeroSlides({ id: s.id, image_url, mobile_image_url, video_url, mobile_video_url, alt: HERO_ALT.en, tone: "light", is_placeholder: false })
      const rows = await translation.listTranslations({ reference_id: s.id })
      for (const locale of ["zh-HK", "zh-CN", "fr-FR", "es-ES", "ja-JP"] as const) {
        const row = rows.find((r: any) => r.locale_code === locale)
        if (row) await translation.updateTranslations({ id: row.id, translations: { ...row.translations, alt: HERO_ALT[locale] } })
        else await translation.createTranslations([{ reference: "hero_slide", reference_id: s.id, locale_code: locale, translations: { alt: HERO_ALT[locale] } }])
      }
    }
  }

  const links = [
    { key: "instagram", label: "Instagram link (leave empty to hide)", value: "https://www.instagram.com/richandrare_jewellery" },
    { key: "xiaohongshu", label: "Xiaohongshu link (leave empty to hide)", value: "https://xhslink.cn/o/7YQUDBO383c" },
  ]
  const settings = await content.listSiteSettings({})
  for (const l of links) {
    const row = settings.find((x: any) => x.key === l.key)
    if (!row) await content.createSiteSettings([{ ...l, is_public: true }])
    else if (!row.value) await content.updateSiteSettings({ id: row.id, value: l.value })
  }
  await revalidateStorefront(["content"])
  logger.info(`Home picture: tiger loop set on ${targets.length} slide(s); footer links checked`)
}
