import crypto from "crypto"
import fs from "fs"
import path from "path"
import type { ExecArgs } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"
import { updateProductsWorkflow } from "@medusajs/medusa/core-flows"
import { revalidateStorefront } from "../lib/revalidate"

/**
 * Biubiu (2026-12-05): every Tmall packshot carried the RICH & RARE JEWELLERY logo across the top, which repeats on
 * every tile, and pieces sat small and off centre. The 146 photos in scripts/data/product-photos are the same real
 * photos with the logo painted out (its own rectangle only) and each piece centred and enlarged on white
 * (scripts/remove-photo-logo.py, then scripts/retouch-product-photos.py --fill 0.8).
 *
 * Runs once, with `medusa db:migrate`. A piece is changed only while its photos still come from the Tmall import
 * (metadata.photo_folder equals its handle) and have not been cleaned yet, so photos staff uploaded are left alone.
 */
export default async function productPhotosWithoutLogo({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const productModule = container.resolve(Modules.PRODUCT)
  const files = container.resolve(Modules.FILE)

  const root = path.join(__dirname, "..", "scripts", "data", "product-photos")
  if (!fs.existsSync(root)) return logger.info("Product photos: no cleaned photos in this build")
  let changed = 0
  for (const handle of fs.readdirSync(root).sort()) {
    const dir = path.join(root, handle)
    if (!fs.statSync(dir).isDirectory()) continue
    const [product] = await productModule.listProducts({ handle }, { take: 1 })
    if (!product) continue
    const meta: Record<string, any> = { ...(product.metadata ?? {}) }
    if (meta.photo_folder !== handle || meta.photo_logo_removed) continue

    const names = fs.readdirSync(dir).filter((f) => f.endsWith(".webp")).sort((a, b) => parseInt(a) - parseInt(b))
    const urls: string[] = []
    const hashes: string[] = []
    for (const name of names) {
      const content = fs.readFileSync(path.join(dir, name))
      const hash = crypto.createHash("sha256").update(content).digest("hex")
      const [up] = await files.createFiles([
        { filename: `products/${handle}/${hash.slice(0, 16)}.webp`, mimeType: "image/webp", content: content.toString("base64"), access: "public" } as any,
      ])
      urls.push(up.url)
      hashes.push(hash)
    }
    if (!urls.length) continue
    meta.photo_sha256 = hashes
    meta.photo_urls = Object.fromEntries(hashes.map((h, i) => [h, urls[i]]))
    meta.photo_logo_removed = true
    await updateProductsWorkflow(container).run({
      input: { selector: { id: product.id }, update: { images: urls.map((url) => ({ url })), thumbnail: urls[0], metadata: meta } },
    })
    changed++
  }
  await revalidateStorefront(["products"])
  logger.info(`Product photos: logo removed and framing tightened on ${changed} piece(s)`)
}
