import nodemailer from 'nodemailer'

import type { ContactSnapshot, SendResult } from './types'

export async function sendContactEmail(
  submission: ContactSnapshot,
): Promise<SendResult> {
  const host = process.env.SMTP_HOST
  const to = process.env.MAIL_TO_ADMIN
  if (!host || !to) {
    return { ok: false, skipped: true, error: 'SMTP_HOST یا MAIL_TO_ADMIN تنظیم نشده است.' }
  }

  const port = Number.parseInt(process.env.SMTP_PORT || '587', 10)
  const user = process.env.SMTP_USER
  const pass = process.env.SMTP_PASS
  const from = process.env.SMTP_FROM || user || 'no-reply@localhost'

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: user ? { user, pass } : undefined,
    connectionTimeout: 15_000,
    greetingTimeout: 15_000,
    socketTimeout: 20_000,
  })

  const lines = [
    'پیام جدید از فرم تماس سایت',
    '',
    `نام: ${submission.name || '—'}`,
    `تلفن: ${submission.phone || '—'}`,
    `ایمیل: ${submission.email || '—'}`,
    `موضوع: ${submission.subject || '—'}`,
    `زبان: ${submission.locale || '—'}`,
    `کشور/شهر: ${[submission.country, submission.city].filter(Boolean).join(' / ') || '—'}`,
    `صفحه مبدأ: ${submission.sourcePage || '—'}`,
    '',
    'متن پیام:',
    submission.message || '',
    '',
    process.env.SERVER_URL && submission.id
      ? `پنل مدیریت: ${process.env.SERVER_URL}/admin/collections/contact-submissions/${submission.id}`
      : '',
  ]

  try {
    const info = await transporter.sendMail({
      from,
      to: to.split(',').map((item) => item.trim()).filter(Boolean),
      subject: `[ANBS] پیام جدید تماس${submission.subject ? `: ${submission.subject}` : ''}`,
      text: lines.join('\n'),
    })
    return { ok: true, providerMessageId: info.messageId }
  } catch (error) {
    return {
      ok: false,
      error: `SMTP: ${error instanceof Error ? error.message : String(error)}`,
    }
  }
}
