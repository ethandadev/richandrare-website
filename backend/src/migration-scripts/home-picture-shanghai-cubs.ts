import fs from "fs"
import path from "path"
import type { ExecArgs } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"
import { CONTENT_MODULE } from "../modules/content"
import { HERO_ALT } from "../scripts/data/site-content"
import { revalidateStorefront } from "../lib/revalidate"

/**
 * Swaps the home picture on a shop seeded before 2026-12-01 for Ethan's tiger cubs on a
 * Shanghai rooftop (new shops get it from the seed). Runs once, with `medusa db:migrate`.
 *
 * Only slides that still show the seeded picture or are flagged as a placeholder change,
 * so a picture staff uploaded in the admin is left alone. The link goes to Collector.
 */
export default async function homePictureShanghaiCubs({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const content: any = container.resolve(CONTENT_MODULE)
  const translation: any = container.resolve(Modules.TRANSLATION)
  const files = container.resolve(Modules.FILE)

  const slides = await content.listHeroSlides({})
  const targets = slides.filter((s: any) => s.is_placeholder || /hero_desktop/.test(s.image_url ?? ""))
  if (!targets.length) {
    logger.info("Home picture: no seeded slide to replace")
    return
  }

  const dir = path.join(__dirname, "..", "scripts", "data", "site")
  const upload = async (name: string, as: string) => {
    const [file] = await files.createFiles([
      { filename: as, mimeType: "image/webp", content: fs.readFileSync(path.join(dir, name)).toString("base64"), access: "public" } as any,
    ])
    return file.url
  }
  // New file names so Cloudflare and browsers don't keep showing the old picture.
  const image_url = await upload("hero_desktop.webp", "site/hero-shanghai-cubs.webp")
  const mobile_image_url = await upload("hero_mobile.webp", "site/hero-shanghai-cubs-upright.webp")

  for (const s of targets) {
    await content.updateHeroSlides({
      id: s.id,
      image_url,
      mobile_image_url,
      alt: HERO_ALT.en,
      link: "/collections/collector",
      tone: "light",
      is_placeholder: false,
    })
    const rows = await translation.listTranslations({ reference_id: s.id })
    for (const locale of ["zh-HK", "zh-CN", "fr-FR", "es-ES", "ja-JP"] as const) {
      const row = rows.find((r: any) => r.locale_code === locale)
      if (row) await translation.updateTranslations({ id: row.id, translations: { ...row.translations, alt: HERO_ALT[locale] } })
      else await translation.createTranslations([{ reference: "hero_slide", reference_id: s.id, locale_code: locale, translations: { alt: HERO_ALT[locale] } }])
    }
  }
  await revalidateStorefront(["content"])
  logger.info(`Home picture: replaced on ${targets.length} slide(s)`)
}
