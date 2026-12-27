import type { ContactSnapshot, SendResult } from './types'

export interface SmsProvider {
  readonly name: string
  send(input: {
    to: string
    template: string
    params: Record<string, string>
    text?: string
  }): Promise<SendResult>
}

type SmsProviderName = 'log' | 'kavenegar' | 'smsir' | 'farazsms' | 'ghasedak'

/** Logs the SMS to the console; useful for development and for providers TBD. */
class LogSmsProvider implements SmsProvider {
  readonly name = 'log'
  async send(input: { to: string; template: string; text?: string }): Promise<SendResult> {
    console.info(
      `[sms:log] template=${input.template} to=${input.to} text=${input.text || ''}`,
    )
    return { ok: true, providerMessageId: `log:${Date.now()}` }
  }
}

/**
 * Stub providers keep env + endpoint mapping in place. Fill `send` when the
 * provider is chosen; nothing else in the notification pipeline changes.
 */
class StubSmsProvider implements SmsProvider {
  readonly name: string
  readonly endpoint: string

  constructor(name: Exclude<SmsProviderName, 'log'>, endpoint: string) {
    this.name = name
    this.endpoint = endpoint
  }

  async send(): Promise<SendResult> {
    return {
      ok: false,
      permanent: true,
      error: `ارائه‌دهنده پیامک «${this.name}» هنوز پیاده‌سازی نشده است (endpoint آماده: ${this.endpoint}). در .env مقدار SMS_PROVIDER=log بگذارید یا send این آداپتور را تکمیل کنید.`,
    }
  }
}

const providers: Record<SmsProviderName, SmsProvider> = {
  log: new LogSmsProvider(),
  kavenegar: new StubSmsProvider('kavenegar', 'https://api.kavenegar.com/v1/{SMS_API_KEY}/sms/send.json'),
  smsir: new StubSmsProvider('smsir', 'https://api.sms.ir/v1/send/bulk'),
  farazsms: new StubSmsProvider('farazsms', 'https://ippanel.com/api/select'),
  ghasedak: new StubSmsProvider('ghasedak', 'https://api.ghasedak.me/v2/sms/send/simple'),
}

export function getSmsProvider(): SmsProvider {
  const raw = (process.env.SMS_PROVIDER || 'log').trim().toLowerCase()
  const name = (raw in providers ? raw : 'log') as SmsProviderName
  return providers[name]
}

export function buildContactSmsText(submission: ContactSnapshot): string {
  const parts = [
    'پیام جدید تماس',
    submission.name ? `نام: ${submission.name}` : null,
    submission.phone ? `تلفن: ${submission.phone}` : null,
    submission.subject ? `موضوع: ${submission.subject}` : null,
    submission.message ? `متن: ${submission.message.slice(0, 140)}` : null,
  ].filter(Boolean)
  return parts.join(' | ')
}

export async function sendSms(
  submission: ContactSnapshot,
): Promise<SendResult> {
  const to = process.env.SMS_ADMIN_TO
  if (!to) {
    return { ok: false, skipped: true, error: 'SMS_ADMIN_TO تنظیم نشده است.' }
  }
  const provider = getSmsProvider()
  const recipients = to.split(',').map((item) => item.trim()).filter(Boolean)
  for (const recipient of recipients) {
    const result = await provider.send({
      to: recipient,
      template: process.env.SMS_TEMPLATE_CONTACT || 'contact_notify_admin',
      params: {
        name: submission.name || '',
        phone: submission.phone || '',
        subject: submission.subject || '',
        message: submission.message || '',
      },
      text: buildContactSmsText(submission),
    })
    if (!result.ok) return result
  }
  return { ok: true, providerMessageId: `${provider.name}:${recipients.length}` }
}
