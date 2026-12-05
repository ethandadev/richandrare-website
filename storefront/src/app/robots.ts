import type { MetadataRoute } from "next"
import { LOCALES } from "@/lib/i18n"
import { INDEXABLE, SITE } from "@/lib/seo"

/** Search engines may read the shop; private pages (bag, checkout, account, orders) and search results are kept out. */
export default function robots(): MetadataRoute.Robots {
  if (!INDEXABLE) return { rules: [{ userAgent: "*", disallow: "/" }] }
  const privatePaths = ["bag", "checkout", "account", "wishlist", "order", "search"]
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/api/", ...LOCALES.flatMap((l) => privatePaths.map((p) => `/${l}/${p}`))] }],
    sitemap: `${SITE}/sitemap.xml`,
  }
}
