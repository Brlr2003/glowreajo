import { Resend } from "resend"

export const FROM_EMAIL = process.env.RESEND_FROM_EMAIL || "info@glowreajo.com"

let client: Resend | null = null

// Created lazily: `new Resend()` throws when the key is missing, and doing that
// at import time would take down every route that imports this file.
function getResend(): Resend {
  if (!process.env.RESEND_API_KEY) {
    throw new Error("RESEND_API_KEY is not set, so no email can be sent")
  }
  if (!client) client = new Resend(process.env.RESEND_API_KEY)
  return client
}

interface SendEmailArgs {
  from: string
  to: string | string[]
  subject: string
  html: string
  replyTo?: string | string[]
  /** Same key within 24h is sent once by Resend, so retried events don't double-send. */
  idempotencyKey?: string
}

const MAX_ATTEMPTS = 3

/** Sends one email and returns the Resend message id. Retries only when rate limited. */
export async function sendEmail({ idempotencyKey, ...payload }: SendEmailArgs): Promise<string | undefined> {
  for (let attempt = 1; ; attempt++) {
    const { data, error } = await getResend().emails.send(payload, idempotencyKey ? { idempotencyKey } : undefined)
    if (!error) return data?.id

    const rateLimited = error.name === "rate_limit_exceeded" || error.statusCode === 429
    if (!rateLimited || attempt >= MAX_ATTEMPTS) {
      throw new Error(`${error.name}: ${error.message}`)
    }
    await new Promise((resolve) => setTimeout(resolve, 1000 * attempt))
  }
}

export async function sendOtpEmail(to: string, code: string) {
  await sendEmail({
    from: `GlowReaJo <${FROM_EMAIL}>`,
    to,
    subject: `Your GlowReaJo verification code: ${code}`,
    html: `
      <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 32px;">
        <div style="text-align: center; margin-bottom: 24px;">
          <h1 style="color: #e8998d; font-size: 24px; margin: 0;">GlowReaJo</h1>
          <p style="color: #888; font-size: 14px; margin-top: 4px;">Your K-Beauty Destination</p>
        </div>
        <div style="background: #faf7f5; border-radius: 16px; padding: 32px; text-align: center;">
          <p style="color: #333; font-size: 16px; margin: 0 0 8px;">Your verification code is:</p>
          <div style="font-size: 36px; font-weight: bold; letter-spacing: 8px; color: #e8998d; margin: 16px 0;">
            ${code}
          </div>
          <p style="color: #888; font-size: 13px; margin: 16px 0 0;">
            This code expires in 5 minutes. Do not share it with anyone.
          </p>
        </div>
        <p style="color: #aaa; font-size: 12px; text-align: center; margin-top: 24px;">
          If you didn't request this code, please ignore this email.
        </p>
      </div>
    `,
  })
}
