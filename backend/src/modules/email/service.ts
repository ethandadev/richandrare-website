import { mkdir, writeFile } from "node:fs/promises"
import path from "node:path"
import type { Logger, NotificationTypes } from "@medusajs/framework/types"
import { AbstractNotificationProviderService, MedusaError } from "@medusajs/framework/utils"
import { isSingleEmail } from "../../lib/email/escape"

type Options = {
  /** Resend API key. Without it, emails are written to preview_dir instead of being sent. */
  api_key?: string
  /** "Rich & Rare <orders@richandrare.hk>". Must be on a domain verified in Resend. */
  from?: string
  reply_to?: string
  preview_dir?: string
}

/**
 * Sends the shop's emails through Resend's HTTP API. The subscribers render the
 * subject, HTML and text; this class only delivers them.
 *
 * Resend was picked for its free allowance (3,000 emails a month at the time of the build),
 * which covers this shop's order volume many times over.
 */
export default class EmailProviderService extends AbstractNotificationProviderService {
  static identifier = "rr-email"
  protected options_: Options
  protected logger_: Logger

  constructor({ logger }: { logger: Logger }, options: Options) {
    super()
    this.options_ = options
    this.logger_ = logger
  }

  static validateOptions(options: Record<string, unknown>) {
    if (options.api_key && !options.from) {
      throw new MedusaError(MedusaError.Types.INVALID_DATA, "EMAIL_FROM must be set when RESEND_API_KEY is set.")
    }
  }

  async send(n: NotificationTypes.ProviderSendNotificationDTO): Promise<NotificationTypes.ProviderSendNotificationResultsDTO> {
    const to = String(n.to || "").trim()
    // One plain address only: no lists, no display names, nothing that could add recipients.
    if (!isSingleEmail(to)) throw new MedusaError(MedusaError.Types.INVALID_DATA, "Refusing to send: recipient is not a single email address.")
    const subject = n.content?.subject
    const html = n.content?.html
    if (!subject || !html) throw new MedusaError(MedusaError.Types.INVALID_DATA, `Email "${n.template}" has no rendered content.`)
    const text = n.content?.text || undefined
    const idempotencyKey = typeof n.provider_data?.idempotency_key === "string" ? n.provider_data.idempotency_key : undefined

    if (!this.options_.api_key) return this.preview(n.template, to, subject, html)

    const payload = JSON.stringify({
      from: this.options_.from,
      to: [to],
      subject: subject.replace(/[\r\n]+/g, " ").slice(0, 200),
      html,
      text,
      reply_to: this.options_.reply_to || undefined,
      tags: [{ name: "template", value: n.template.replace(/[^A-Za-z0-9_-]/g, "_").slice(0, 256) }],
    })
    const headers = {
      Authorization: `Bearer ${this.options_.api_key}`,
      "Content-Type": "application/json",
      ...(idempotencyKey ? { "Idempotency-Key": idempotencyKey.slice(0, 256) } : {}),
    }

    // Up to three tries on network errors, 429 and 5xx. The same idempotency key
    // goes with every try, so Resend sends the email once even if a reply was lost.
    let body: { id?: string; message?: string } = {}
    for (let attempt = 1; ; attempt++) {
      let res: Response | null = null
      let networkError: Error | null = null
      try {
        res = await fetch("https://api.resend.com/emails", { method: "POST", headers, body: payload, signal: AbortSignal.timeout(15_000) })
      } catch (e) {
        networkError = e as Error
      }
      if (res?.ok) {
        body = (await res.json().catch(() => ({}))) as typeof body
        break
      }
      const status = res?.status ?? 0
      const retryable = !res || status === 429 || status >= 500
      if (res) body = (await res.json().catch(() => ({}))) as typeof body
      if (!retryable || attempt >= 3) {
        // Recipient address is left out of the log on purpose.
        this.logger_.error(`Email "${n.template}" was not sent: ${res ? `Resend answered ${status} ${body.message ?? ""}` : `network error ${networkError?.message ?? ""}`}`)
        throw new MedusaError(MedusaError.Types.UNEXPECTED_STATE, res ? `Email provider refused the message (${status}).` : "Email provider could not be reached.")
      }
      await sleep(retryDelay(attempt, res?.headers.get("retry-after")))
    }
    return { id: body.id }
  }

  /** Local development: write the email to a file so it can be opened in a browser. */
  private async preview(template: string, to: string, subject: string, html: string) {
    const dir = this.options_.preview_dir || path.join(process.cwd(), ".emails")
    await mkdir(dir, { recursive: true })
    const stamp = new Date().toISOString().replace(/[:.]/g, "-")
    const file = path.join(dir, `${stamp}-${template.replace(/[^a-z0-9-]/gi, "_")}.html`)
    await writeFile(file, `<!-- to: ${to.replace(/--/g, "")} | subject: ${subject.replace(/--/g, "")} -->\n${html}`)
    this.logger_.info(`Email "${template}" not sent (no RESEND_API_KEY). Preview: ${file}`)
    return { id: `preview_${stamp}` }
  }
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

/** About 0.5 s, then 1.5 s, with some jitter. A Retry-After header is honoured up to 5 s. */
export function retryDelay(attempt: number, retryAfter?: string | null): number {
  const base = attempt === 1 ? 500 : 1500
  const jitter = Math.floor(Math.random() * 250)
  const ra = Number(retryAfter)
  if (Number.isFinite(ra) && ra > 0) return Math.min(ra * 1000, 5000) + jitter
  return base + jitter
}
