import type { NextConfig } from "next"

const backend = new URL(process.env.MEDUSA_BACKEND_URL || "http://localhost:9000")
const assets = process.env.NEXT_PUBLIC_ASSET_HOST ? new URL(process.env.NEXT_PUBLIC_ASSET_HOST) : null

const isProd = process.env.NODE_ENV === "production"
// The Docker preview (preview/compose.yml) runs a production build on plain http://localhost,
// with photos served by the backend on localhost too.
const localPreview = process.env.PREVIEW_ON_LOCALHOST === "true"

/**
 * Content-Security-Policy. Next.js puts small inline scripts in every page, so
 * scripts need 'unsafe-inline'; the policy still limits which outside sites may
 * run code (Stripe for card payment, Cloudflare Turnstile and Web Analytics),
 * blocks plugins and <base> tricks, stops forms posting elsewhere and keeps the
 * shop out of other sites' frames.
 */
function contentSecurityPolicy(opts: { dev?: boolean; plainHttp?: boolean; assetOrigin?: string | null; devBackend?: string | null } = {}) {
  const stripe = ["https://js.stripe.com", "https://*.js.stripe.com"]
  const directives: Record<string, string[]> = {
    "default-src": ["'self'"],
    "script-src": ["'self'", "'unsafe-inline'", ...(opts.dev ? ["'unsafe-eval'"] : []), ...stripe, "https://challenges.cloudflare.com", "https://static.cloudflareinsights.com"],
    "style-src": ["'self'", "'unsafe-inline'"],
    // In development and the local preview, photos come from the backend over plain http (localhost).
    // https: already covers the OpenStreetMap tiles of the boutique maps; listed to keep that dependency visible.
    "img-src": ["'self'", "data:", "blob:", "https:", "https://tile.openstreetmap.org", ...(opts.devBackend ? [opts.devBackend] : [])],
    "font-src": ["'self'", "data:"],
    "media-src": ["'self'", ...(opts.assetOrigin ? [opts.assetOrigin] : []), ...(opts.devBackend ? [opts.devBackend] : [])],
    "connect-src": ["'self'", "https://api.stripe.com", "https://cloudflareinsights.com", ...(opts.assetOrigin ? [opts.assetOrigin] : []), ...(opts.dev ? ["ws:"] : [])],
    "frame-src": [...stripe, "https://hooks.stripe.com", "https://challenges.cloudflare.com"],
    "worker-src": ["'self'", "blob:"],
    "object-src": ["'none'"],
    "base-uri": ["'self'"],
    "form-action": ["'self'"],
    "frame-ancestors": ["'none'"],
  }
  const policy = Object.entries(directives).map(([k, v]) => `${k} ${v.join(" ")}`)
  if (!opts.dev && !opts.plainHttp) policy.push("upgrade-insecure-requests")
  return policy.join("; ")
}

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy({ dev: !isProd, plainHttp: localPreview, assetOrigin: assets?.origin ?? null, devBackend: (!isProd || localPreview) && backend.protocol === "http:" ? backend.origin : null }) },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(self \"https://js.stripe.com\")" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
]

const nextConfig: NextConfig = {
  output: "standalone",
  poweredByHeader: false,
  devIndicators: false,
  images: {
    formats: ["image/avif", "image/webp"],
    // Photos are at most 2400 px wide, so screen widths stop there (Next's default list goes to 3840).
    deviceSizes: [640, 750, 828, 1080, 1200, 1600, 1920, 2400],
    // A resized photo is kept for a week, so the server rarely re-encodes AVIF. Photos uploaded in the
    // admin get a new address each time. A catalogue photo overwritten in place under static/products
    // shows after a week, or at once after a Cloudflare purge and a fresh storefront container (docs/deployment.md).
    minimumCacheTTL: 604800,
    remotePatterns: [
      { protocol: backend.protocol.replace(":", "") as "http" | "https", hostname: backend.hostname, port: backend.port, pathname: "/static/**" },
      ...(assets ? [{ protocol: assets.protocol.replace(":", "") as "http" | "https", hostname: assets.hostname, pathname: "/**" }] : []),
    ],
    // Local development and the local preview serve photos from localhost. The test server
    // (deploy/test/compose.test.yml) resolves its photo host to nginx inside Docker. Production never sets it.
    dangerouslyAllowLocalIP: !isProd || localPreview || process.env.IMAGES_ALLOW_LOCAL_IP === "true",
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }]
  },
}

export default nextConfig
