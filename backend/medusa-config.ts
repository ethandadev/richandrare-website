import { adminBrandPlugin } from "./brand/admin-brand"
import { loadEnv, defineConfig, Modules } from "@medusajs/framework/utils"
import { checkEmail, checkStripe, secretOrFail } from "./src/lib/config-checks"

loadEnv(process.env.NODE_ENV || "development", process.cwd())

const isProd = process.env.NODE_ENV === "production"

const modules: any[] = [
  { resolve: "./src/modules/jewellery" },
  { resolve: "./src/modules/content" },
  { resolve: "./src/modules/wishlist" },
  { resolve: "./src/modules/staff" },
]

checkStripe()
checkEmail()

// Order, password and appointment emails. Without RESEND_API_KEY they are written to backend/.emails for previewing.
modules.push({
  resolve: "@medusajs/medusa/notification",
  options: {
    providers: [
      {
        resolve: "./src/modules/email",
        id: "email",
        options: {
          channels: ["email"],
          api_key: process.env.RESEND_API_KEY,
          from: process.env.EMAIL_FROM,
          reply_to: process.env.EMAIL_REPLY_TO,
        },
      },
    ],
  },
})

if (process.env.STRIPE_API_KEY) {
  modules.push({
    resolve: "@medusajs/medusa/payment",
    options: {
      providers: [
        {
          resolve: "@medusajs/medusa/payment-stripe",
          id: "stripe",
          options: {
            apiKey: process.env.STRIPE_API_KEY,
            webhookSecret: process.env.STRIPE_WEBHOOK_SECRET,
            // Plan: card authorisations expire after 7 days, so capture at once.
            capture: true,
            automatic_payment_methods: true,
          },
        },
      ],
    },
  })
}

if (process.env.REDIS_URL) {
  modules.push(
    // A failed subscriber (an email that didn't go out) is retried three times, 5 s apart and then longer.
    { resolve: "@medusajs/medusa/event-bus-redis", options: { redisUrl: process.env.REDIS_URL, jobOptions: { attempts: 3, backoff: { type: "exponential", delay: 5000 } } } },
    { resolve: "@medusajs/medusa/workflow-engine-redis", options: { redis: { url: process.env.REDIS_URL } } },
    { resolve: "@medusajs/medusa/locking", options: { providers: [{ resolve: "@medusajs/medusa/locking-redis", id: "locking-redis", is_default: true, options: { redisUrl: process.env.REDIS_URL } }] } },
  )
}

if (process.env.S3_BUCKET) {
  // Cloudflare R2 speaks the S3 protocol.
  modules.push({
    resolve: "@medusajs/medusa/file",
    options: {
      providers: [
        {
          resolve: "@medusajs/medusa/file-s3",
          id: "s3",
          options: {
            file_url: process.env.S3_FILE_URL,
            access_key_id: process.env.S3_ACCESS_KEY_ID,
            secret_access_key: process.env.S3_SECRET_ACCESS_KEY,
            region: process.env.S3_REGION || "auto",
            bucket: process.env.S3_BUCKET,
            endpoint: process.env.S3_ENDPOINT,
          },
        },
      ],
    },
  })
} else {
  // Photos stored on the server's disk. The public address must be set in production,
  // otherwise Medusa saves photo links as http://localhost:9000/static.
  modules.push({
    resolve: "@medusajs/medusa/file",
    options: {
      providers: [
        {
          resolve: "@medusajs/medusa/file-local",
          id: "local",
          options: {
            upload_dir: "static",
            backend_url: (process.env.FILE_BASE_URL || "http://localhost:9000/static").replace(/\/$/, ""),
          },
        },
      ],
    },
  })
}

module.exports = defineConfig({
  projectConfig: {
    databaseUrl: process.env.DATABASE_URL,
    redisUrl: process.env.REDIS_URL,
    workerMode: (process.env.MEDUSA_WORKER_MODE as any) || "shared",
    http: {
      storeCors: process.env.STORE_CORS!,
      adminCors: process.env.ADMIN_CORS!,
      authCors: process.env.AUTH_CORS!,
      jwtSecret: secretOrFail("JWT_SECRET"),
      cookieSecret: secretOrFail("COOKIE_SECRET"),
    },
    cookieOptions: {
      sameSite: "lax",
      secure: isProd,
      httpOnly: true,
    },
  },
  admin: {
    disable: process.env.DISABLE_MEDUSA_ADMIN === "true",
    backendUrl: process.env.MEDUSA_BACKEND_URL,
    path: (process.env.ADMIN_PATH as `/${string}`) || "/app",
    // Medusa merges this into its own Vite config, so only our addition goes here.
    vite: () => ({ plugins: [adminBrandPlugin()] }),
  },
  modules,
})
