import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"
import { z } from "@medusajs/framework/zod"
import { createHash } from "node:crypto"
import { accountExists, signupLink } from "../../../lib/email/templates"
import { toEmailLocale } from "../../../lib/email/strings"
import { brand, sendEmail, storefrontUrl } from "../../../lib/email/send"
import { makeSignupToken } from "../../../lib/signup-token"

export const StoreAccountRequestSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(200),
  first_name: z.string().trim().min(1).max(80),
  last_name: z.string().trim().min(1).max(80),
  locale: z.string().max(10).optional(),
})

/**
 * Step one of creating an account. The answer is the same whether or not the email
 * already has an account; the difference only shows in the inbox: a link to finish the
 * account, or a note that one exists. So the form cannot be used to find out who shops here.
 */
export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const body = req.validatedBody as z.infer<typeof StoreAccountRequestSchema>
  const locale = toEmailLocale(body.locale)
  const logger = req.scope.resolve(ContainerRegistrationKeys.LOGGER)
  // Sent after answering, so the time to answer does not differ between the two cases either.
  res.status(202).json({ ok: true })
  try {
    const auth = req.scope.resolve(Modules.AUTH)
    const existing = await auth.listProviderIdentities({ entity_id: body.email, provider: "emailpass" })
    const hour = new Date().toISOString().slice(0, 13)
    const key = createHash("sha256").update(`${body.email}|${hour}`).digest("hex").slice(0, 32)
    if (existing.length) {
      await sendEmail(req.scope, {
        to: body.email,
        template: "account-exists",
        rendered: accountExists(locale, `${storefrontUrl()}/${locale}/account`, brand()),
        idempotencyKey: `account-exists-${key}`,
      })
    } else {
      const token = makeSignupToken({ email: body.email, first_name: body.first_name, last_name: body.last_name, locale })
      await sendEmail(req.scope, {
        to: body.email,
        template: "signup-link",
        rendered: signupLink(locale, `${storefrontUrl()}/${locale}/account/create?token=${encodeURIComponent(token)}`, brand()),
        idempotencyKey: `signup-link-${createHash("sha256").update(token).digest("hex").slice(0, 32)}`,
      })
    }
  } catch (e) {
    logger.error(`Account request email failed: ${(e as Error).message}`)
  }
}
