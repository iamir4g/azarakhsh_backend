import type { ContactSnapshot, SendResult } from './types'

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
}

function truncate(value: string, max = 1200): string {
  return value.length > max ? `${value.slice(0, max)}…` : value
}

export function buildTelegramMessage(submission: ContactSnapshot): string {
  const adminBase = (process.env.SERVER_URL || '').replace(/\/$/, '')
  const adminLink =
    adminBase && submission.id
      ? `${adminBase}/admin/collections/contact-submissions/${submission.id}`
      : null

  const lines = [
    '📩 <b>پیام جدید از فرم تماس</b>',
    '',
    `<b>نام:</b> ${escapeHtml(submission.name || '—')}`,
    `<b>تلفن:</b> ${escapeHtml(submission.phone || '—')}`,
    submission.email ? `<b>ایمیل:</b> ${escapeHtml(submission.email)}` : null,
    submission.subject ? `<b>موضوع:</b> ${escapeHtml(submission.subject)}` : null,
    `<b>زبان:</b> ${escapeHtml(submission.locale || '—')}`,
    submission.country || submission.city
      ? `<b>موقعیت:</b> ${escapeHtml([submission.country, submission.city].filter(Boolean).join(' / '))}`
      : null,
    submission.sourcePage ? `<b>صفحه مبدأ:</b> ${escapeHtml(submission.sourcePage)}` : null,
    '',
    `<b>پیام:</b>\n${escapeHtml(truncate(submission.message || ''))}`,
    adminLink ? `\n<a href="${escapeHtml(adminLink)}">مشاهده در پنل مدیریت</a>` : null,
  ].filter((line): line is string => line !== null)

  return lines.join('\n')
}

export async function sendTelegram(
  target: string,
  submission: ContactSnapshot,
): Promise<SendResult> {
  const token = process.env.TELEGRAM_BOT_TOKEN
  const chatIdsRaw = process.env.TELEGRAM_CHAT_ID
  if (!token || !chatIdsRaw) {
    return { ok: false, skipped: true, error: 'TELEGRAM_BOT_TOKEN یا TELEGRAM_CHAT_ID تنظیم نشده است.' }
  }

  const chatIds =
    target && target !== 'admins'
      ? target.split(',').map((item) => item.trim()).filter(Boolean)
      : chatIdsRaw.split(',').map((item) => item.trim()).filter(Boolean)

  if (chatIds.length === 0) {
    return { ok: false, skipped: true, error: 'گیرنده تلگرام مشخص نیست.' }
  }

  const text = buildTelegramMessage(submission)
  let lastError: string | undefined
  let sentCount = 0

  for (const chatId of chatIds) {
    try {
      const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: chatId,
          text,
          parse_mode: 'HTML',
          disable_web_page_preview: true,
        }),
        signal: AbortSignal.timeout(15_000),
      })

      if (response.ok) {
        sentCount += 1
        continue
      }

      let description = `HTTP ${response.status}`
      let retryAfterSeconds: number | undefined
      try {
        const json = (await response.json()) as {
          description?: string
          parameters?: { retry_after?: number }
        }
        if (json.description) description = json.description
        if (typeof json.parameters?.retry_after === 'number') {
          retryAfterSeconds = json.parameters.retry_after
        }
      } catch {
        // ignore body parse errors
      }
      lastError = `تلگرام (${chatId}): ${description}`
      if (response.status === 429 && retryAfterSeconds) break
    } catch (error) {
      lastError = `تلگرام (${chatId}): ${error instanceof Error ? error.message : String(error)}`
    }
  }

  if (sentCount === chatIds.length) {
    return { ok: true, providerMessageId: `telegram:${sentCount}` }
  }
  return { ok: false, error: lastError || 'ارسال تلگرام ناموفق بود.' }
}
