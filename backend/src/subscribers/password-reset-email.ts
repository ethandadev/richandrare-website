import type { SubscriberArgs, SubscriberConfig } from "@medusajs/framework"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { passwordReset } from "../lib/email/templates"
import { toEmailLocale } from "../lib/email/strings"
import { isSingleEmail } from "../lib/email/escape"
import { brand, sendEmail, storefrontUrl } from "../lib/email/send"

type Payload = { entity_id: string; actor_type: string; token: string; metadata?: Record<string, unknown> }

/**
 * Customer password reset. Staff resets are left to Medusa's admin flow.
 * The link always points at our own storefront; only the language comes from
 * the request, and it is checked against the six shop languages.
 */
export default async function passwordResetEmail({ event, container }: SubscriberArgs<Payload>) {
  const { entity_id: email, actor_type, token, metadata } = event.data
  if (actor_type !== "customer" || !token || !isSingleEmail(String(email))) return
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const locale = toEmailLocale(metadata?.locale)
  const url = `${storefrontUrl()}/${locale}/account/reset?token=${encodeURIComponent(token)}&email=${encodeURIComponent(email)}`
  try {
    await sendEmail(container, {
      to: email,
      template: "password-reset",
      rendered: passwordReset(locale, url, brand()),
      // Each token gets one email; a hash keeps the token itself out of the notification table.
      idempotencyKey: `password-reset-${await shortHash(token)}`,
    })
  } catch (e) {
    logger.error(`Password reset email failed: ${(e as Error).message}`)
    throw e
  }
}

async function shortHash(v: string) {
  const { createHash } = await import("node:crypto")
  return createHash("sha256").update(v).digest("hex").slice(0, 32)
}

export const config: SubscriberConfig = { event: "auth.password_reset" }
