import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { Modules } from "@medusajs/framework/utils"
import { z } from "@medusajs/framework/zod"
import { createCustomerAccountWorkflow } from "@medusajs/medusa/core-flows"
import { checkNewPassword } from "../../../../lib/password-policy"
import { readSignupToken } from "../../../../lib/signup-token"

export const StoreAccountCompleteSchema = z.object({
  token: z.string().min(10).max(4000),
  password: z.string().min(10).max(200),
})

/**
 * Step two: the link from the email plus a password creates the account. Only someone
 * holding the link reaches this, so saying "already used" here reveals nothing new.
 */
export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const { token, password } = req.validatedBody as z.infer<typeof StoreAccountCompleteSchema>
  const claims = readSignupToken(token)
  if (!claims) return res.status(400).json({ type: "invalid_link", message: "This link has expired or is not valid." })

  if ((await checkNewPassword(password)) === "breached") {
    return res.status(400).json({ type: "password_breached", message: "This password has appeared in a data breach. Please choose another." })
  }

  const auth = req.scope.resolve(Modules.AUTH)
  const existing = await auth.listProviderIdentities({ entity_id: claims.email, provider: "emailpass" })
  if (existing.length) return res.status(409).json({ type: "used", message: "This account already exists." })

  const { success, authIdentity, error } = await auth.register("emailpass", {
    url: req.url, headers: req.headers as Record<string, string>, query: {}, protocol: req.protocol,
    body: { email: claims.email, password },
  } as any)
  if (!success || !authIdentity) return res.status(400).json({ type: "invalid", message: error || "Could not create the account." })

  try {
    await createCustomerAccountWorkflow(req.scope).run({
      input: {
        authIdentityId: authIdentity.id,
        customerData: { email: claims.email, first_name: claims.first_name, last_name: claims.last_name },
      },
    })
  } catch (e) {
    // Without a customer the sign-in would be useless: take the identity back so the link can be used again.
    await auth.deleteAuthIdentities([authIdentity.id]).catch(() => undefined)
    throw e
  }
  res.json({ ok: true, email: claims.email })
}
