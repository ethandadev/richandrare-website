import type { MedusaContainer } from "@medusajs/framework/types"
import { Modules } from "@medusajs/framework/utils"
import type { Brand, Rendered } from "./templates"
import { isSingleEmail } from "./escape"
import { CONTENT_MODULE } from "../../modules/content"

const trimSlash = (v: string) => v.replace(/\/+$/, "")

export function storefrontUrl(env: NodeJS.ProcessEnv = process.env) {
  return trimSlash(env.STOREFRONT_URL || "http://localhost:8000")
}

export function adminUrl(path: string, env: NodeJS.ProcessEnv = process.env): string | null {
  const base = env.MEDUSA_BACKEND_URL
  if (!base) return null
  return `${trimSlash(base)}${env.ADMIN_PATH || "/app"}${path}`
}

export function brand(env: NodeJS.ProcessEnv = process.env): Brand {
  const home = storefrontUrl(env)
  return {
    homeUrl: home,
    // Email clients block images from localhost, so the logo only goes in when the shop has a public address.
    // EMAIL_LOGO_URL lets a shop whose own address is not public (a staff-only test site) point at a logo anyone can load.
    logoUrl: /^https:\/\//.test(env.EMAIL_LOGO_URL || "") ? String(env.EMAIL_LOGO_URL) : /^https:\/\//.test(home) ? `${home}/logo-email.png` : null,
    csEmail: env.EMAIL_REPLY_TO || "cs@richandrare.com",
  }
}

/** Staff inboxes for new orders and appointment requests: one address, or several separated by commas. */
export function staffInboxes(env: NodeJS.ProcessEnv = process.env): string[] {
  return parseInboxes(env.STAFF_NOTIFY_EMAIL || env.EMAIL_REPLY_TO || "")
}

export function parseInboxes(raw: string): string[] {
  return [...new Set(raw.split(/[,;\n]+/).map((s) => s.trim().toLowerCase()).filter(isSingleEmail))]
}

/** Setting key staff edit under Website > Texts and contacts. */
export const STAFF_NOTIFY_SETTING = "staff_notify_emails"

/** The list staff keep in the admin panel wins; the environment variable is the fallback when it is missing or empty. */
export async function staffRecipients(container: MedusaContainer, env: NodeJS.ProcessEnv = process.env): Promise<string[]> {
  try {
    const content: any = container.resolve(CONTENT_MODULE)
    const [row] = await content.listSiteSettings({ key: STAFF_NOTIFY_SETTING })
    const fromAdmin = parseInboxes(row?.value ?? "")
    if (fromAdmin.length) return fromAdmin
  } catch {
    // Fall back to the environment so a settings hiccup never stops order mail.
  }
  return staffInboxes(env)
}

/** Runs every send, then fails the subscriber if any failed, so the event can be retried. Sent ones are skipped on retry by their idempotency key. */
export async function sendAll(jobs: (() => Promise<unknown>)[]) {
  const results = await Promise.allSettled(jobs.map((j) => j()))
  const failed = results.filter((r): r is PromiseRejectedResult => r.status === "rejected")
  if (failed.length) throw new AggregateError(failed.map((f) => f.reason), `${failed.length} of ${jobs.length} emails failed`)
}

/**
 * Hands a rendered email to the notification module. The idempotency key makes a
 * retried event send at most one email. Rendered content is not stored by Medusa,
 * so links with tokens never land in the database; keep them out of `data` too.
 */
export async function sendEmail(
  container: MedusaContainer,
  input: { to: string; template: string; rendered: Rendered; idempotencyKey: string; resource?: { id: string; type: string } }
) {
  const notifications = container.resolve(Modules.NOTIFICATION)
  await notifications.createNotifications({
    to: input.to,
    channel: "email",
    template: input.template,
    content: input.rendered,
    idempotency_key: input.idempotencyKey,
    provider_data: { idempotency_key: input.idempotencyKey },
    resource_id: input.resource?.id ?? null,
    resource_type: input.resource?.type ?? null,
  })
}
