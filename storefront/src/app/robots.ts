import type { MetadataRoute } from "next"
import { LOCALES } from "@/lib/i18n"
import { SITE } from "@/lib/seo"

/** Search engines may read the shop; private pages (bag, checkout, account, orders) and search results are kept out. */
export default function robots(): MetadataRoute.Robots {
  const privatePaths = ["bag", "checkout", "account", "wishlist", "order", "search"]
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/api/", ...LOCALES.flatMap((l) => privatePaths.map((p) => `/${l}/${p}`))] }],
    sitemap: `${SITE}/sitemap.xml`,
  }
}
