import type { Payload } from 'payload'

type ContactLike = {
  id: string | number
  name?: string | null
  phone?: string | null
  email?: string | null
  subject?: string | null
  message?: string | null
  locale?: string | null
  country?: string | null
  city?: string | null
}

export function getConfiguredChannels(): Array<'telegram' | 'sms' | 'email' | 'webhook'> {
  const channels: Array<'telegram' | 'sms' | 'email' | 'webhook'> = []
  if (process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID) channels.push('telegram')
  if (process.env.SMS_ADMIN_TO && process.env.SMS_PROVIDER) channels.push('sms')
  if (process.env.SMTP_HOST && process.env.MAIL_TO_ADMIN) channels.push('email')
  if (process.env.WEBHOOK_URL) channels.push('webhook')
  return channels
}

/**
 * Creates outbox rows for every configured channel for a contact submission.
 * `suffix` is used for manual resends (so dedupeKey stays unique).
 */
export async function enqueueContactNotifications(
  payload: Payload,
  submission: ContactLike,
  options: { suffix?: string } = {},
): Promise<number> {
  const channels = getConfiguredChannels()
  if (channels.length === 0) {
    // Nothing configured: store a skipped telegram row for visibility in admin.
    await payload.create({
      collection: 'notification-outbox',
      data: {
        event: 'contact.submitted',
        channel: 'telegram',
        target: 'admins',
        payload: { submission: submission as Record<string, unknown> },
        status: 'skipped',
        attempts: 0,
        maxAttempts: 5,
        lastError: 'هیچ کانال اعلانی در env تنظیم نشده است.',
        dedupeKey: `contact:${submission.id}:skipped${options.suffix ? `:${options.suffix}` : ''}`,
      },
      overrideAccess: true,
    })
    return 1
  }

  let created = 0
  for (const channel of channels) {
    await payload.create({
      collection: 'notification-outbox',
      data: {
        event: 'contact.submitted',
        channel,
        target:
          channel === 'telegram'
            ? 'admins'
            : channel === 'sms'
              ? process.env.SMS_ADMIN_TO || 'admins'
              : channel === 'email'
                ? process.env.MAIL_TO_ADMIN || 'admins'
                : process.env.WEBHOOK_URL || 'webhook',
        payload: { submission: submission as Record<string, unknown> },
        status: 'pending',
        attempts: 0,
        maxAttempts: 5,
        nextAttemptAt: new Date().toISOString(),
        dedupeKey: `contact:${submission.id}:${channel}${options.suffix ? `:${options.suffix}` : ''}`,
      },
      overrideAccess: true,
    })
    created += 1
  }
  return created
}
