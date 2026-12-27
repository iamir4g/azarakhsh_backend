import type { Payload } from 'payload'

import { signPayload } from '@/lib/api/hmac'

import { sendContactEmail } from './providers/email'
import { sendSms } from './providers/sms'
import { sendTelegram } from './providers/telegram'
import type { ContactSnapshot, SendResult } from './providers/types'
import { sendWebhook } from './providers/webhook'

const NOTIFICATION_BACKOFF_MS = [
  1 * 60_000,
  5 * 60_000,
  30 * 60_000,
  2 * 60 * 60_000,
  6 * 60 * 60_000,
]

const WEBHOOK_BACKOFF_MS = [
  1 * 60_000,
  5 * 60_000,
  30 * 60_000,
  2 * 60 * 60_000,
  6 * 60 * 60_000,
  12 * 60 * 60_000,
]

function backoffDelay(backoff: number[], attempts: number): number {
  return backoff[Math.min(Math.max(0, attempts - 1), backoff.length - 1)]
}

export type WorkerRunSummary = {
  notificationsProcessed: number
  notificationsSent: number
  notificationsFailed: number
  webhooksProcessed: number
  webhooksSent: number
  webhooksFailed: number
}

async function sendNotification(
  channel: string,
  target: string | null | undefined,
  submission: ContactSnapshot,
): Promise<SendResult> {
  switch (channel) {
    case 'telegram':
      return sendTelegram(target || 'admins', submission)
    case 'sms':
      return sendSms(submission)
    case 'email':
      return sendContactEmail(submission)
    case 'webhook':
      return sendWebhook('contact.submitted', submission)
    default:
      return { ok: false, permanent: true, error: `کانال اعلان ناشناخته: ${channel}` }
  }
}

export async function processNotifications(payload: Payload): Promise<WorkerRunSummary> {
  const summary: WorkerRunSummary = {
    notificationsProcessed: 0,
    notificationsSent: 0,
    notificationsFailed: 0,
    webhooksProcessed: 0,
    webhooksSent: 0,
    webhooksFailed: 0,
  }

  const nowMs = Date.now()
  const pending = await payload.find({
    collection: 'notification-outbox',
    where: { status: { equals: 'pending' } },
    sort: 'createdAt',
    limit: 50,
    depth: 0,
    overrideAccess: true,
  })
  const dueDocs = pending.docs.filter(
    (row) => !row.nextAttemptAt || new Date(row.nextAttemptAt).getTime() <= nowMs,
  )

  for (const row of dueDocs.slice(0, 20)) {
    summary.notificationsProcessed += 1
    const eventData = (row.payload ?? {}) as { submission?: ContactSnapshot }
    const submission: ContactSnapshot = eventData.submission ?? {}
    const attempts = (row.attempts ?? 0) + 1
    const maxAttempts = row.maxAttempts ?? 5

    let result: SendResult
    try {
      result = await sendNotification(row.channel, row.target, submission)
    } catch (error) {
      result = {
        ok: false,
        error: error instanceof Error ? error.message : String(error),
      }
    }

    const update: Record<string, unknown> = { attempts, lastError: result.error ?? null }

    if (result.ok) {
      update.status = 'sent'
      update.sentAt = new Date().toISOString()
      update.nextAttemptAt = null
      summary.notificationsSent += 1
      payload.logger.info(
        { outboxId: row.id, channel: row.channel, event: row.event },
        'Notification sent',
      )
    } else if (result.skipped) {
      update.status = 'skipped'
      update.nextAttemptAt = null
    } else {
      summary.notificationsFailed += 1
      if (result.permanent || attempts >= maxAttempts) {
        update.status = 'dead'
        update.nextAttemptAt = null
      } else if (result.retryAfterSeconds) {
        update.nextAttemptAt = new Date(Date.now() + result.retryAfterSeconds * 1000).toISOString()
      } else {
        update.nextAttemptAt = new Date(Date.now() + backoffDelay(NOTIFICATION_BACKOFF_MS, attempts)).toISOString()
      }
      payload.logger.warn(
        { outboxId: row.id, channel: row.channel, attempts, error: result.error },
        'Notification attempt failed',
      )
    }

    await payload.update({
      collection: 'notification-outbox',
      id: row.id,
      data: update,
      overrideAccess: true,
    })
  }

  return summary
}

type WebhookTarget = {
  url: string
  secret: string
}

function resolveWebhookTarget(row: {
  target: string
  url?: string | null
}): WebhookTarget | null {
  if (row.target === 'site') {
    const base = process.env.SITE_URL
    const secret = process.env.REVALIDATE_SECRET
    if (!base || !secret) return null
    return { url: `${base.replace(/\/$/, '')}/api/revalidate`, secret }
  }
  if (row.target === 'shop') {
    const base = process.env.SHOP_WEBHOOK_URL || process.env.SHOP_URL
    const secret = process.env.SHOP_WEBHOOK_SECRET || process.env.REVALIDATE_SECRET
    if (!base || !secret) return null
    return { url: base.startsWith('http') && process.env.SHOP_WEBHOOK_URL ? base : `${base.replace(/\/$/, '')}/api/revalidate`, secret }
  }
  const url = row.url || process.env.WEBHOOK_URL
  const secret = process.env.WEBHOOK_SECRET
  if (!url || !secret) return null
  return { url, secret }
}

export async function processWebhookDeliveries(payload: Payload): Promise<WorkerRunSummary> {
  const summary: WorkerRunSummary = {
    notificationsProcessed: 0,
    notificationsSent: 0,
    notificationsFailed: 0,
    webhooksProcessed: 0,
    webhooksSent: 0,
    webhooksFailed: 0,
  }

  const nowMs = Date.now()
  const pending = await payload.find({
    collection: 'webhook-deliveries',
    where: { status: { equals: 'pending' } },
    sort: 'createdAt',
    limit: 50,
    depth: 0,
    overrideAccess: true,
  })
  const dueDocs = pending.docs.filter(
    (row) => !row.nextAttemptAt || new Date(row.nextAttemptAt).getTime() <= nowMs,
  )

  for (const row of dueDocs.slice(0, 20)) {
    summary.webhooksProcessed += 1
    const attempts = (row.attempts ?? 0) + 1
    const maxAttempts = row.maxAttempts ?? 6
    const update: Record<string, unknown> = { attempts }

    const target = resolveWebhookTarget({
      target: row.target,
      url: row.url,
    })
    if (!target) {
      update.status = 'skipped'
      update.lastError = 'مقصد یا کلید وبهوک در env تنظیم نشده است.'
      update.nextAttemptAt = null
      await payload.update({
        collection: 'webhook-deliveries',
        id: row.id,
        data: update,
        overrideAccess: true,
      })
      continue
    }

    const body = JSON.stringify({
      tags: Array.isArray(row.tags) ? row.tags : [],
      event: row.event,
      payload: row.payload ?? {},
      timestamp: Date.now(),
    })

    let result: SendResult
    try {
      const response = await fetch(target.url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Signature': signPayload(target.secret, body),
        },
        body,
        signal: AbortSignal.timeout(15_000),
      })
      if (response.ok) {
        result = { ok: true }
      } else {
        const retryAfter = Number.parseInt(response.headers.get('retry-after') || '', 10)
        const snippet = (await response.text().catch(() => '')).slice(0, 300)
        result = {
          ok: false,
          error: `HTTP ${response.status}${snippet ? `: ${snippet}` : ''}`,
          permanent: response.status >= 400 && response.status < 500 && response.status !== 408 && response.status !== 429,
          retryAfterSeconds: Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter : undefined,
        }
      }
    } catch (error) {
      result = {
        ok: false,
        error: error instanceof Error ? error.message : String(error),
      }
    }

    if (result.ok) {
      update.status = 'sent'
      update.deliveredAt = new Date().toISOString()
      update.lastError = null
      update.nextAttemptAt = null
      summary.webhooksSent += 1
    } else {
      summary.webhooksFailed += 1
      update.lastError = result.error ?? 'خطای ناشناخته'
      if (result.permanent || attempts >= maxAttempts) {
        update.status = 'dead'
        update.nextAttemptAt = null
      } else if (result.retryAfterSeconds) {
        update.nextAttemptAt = new Date(Date.now() + result.retryAfterSeconds * 1000).toISOString()
      } else {
        update.nextAttemptAt = new Date(Date.now() + backoffDelay(WEBHOOK_BACKOFF_MS, attempts)).toISOString()
      }
      payload.logger.warn(
        { deliveryId: row.id, target: row.target, attempts, error: result.error },
        'Webhook delivery failed',
      )
    }

    await payload.update({
      collection: 'webhook-deliveries',
      id: row.id,
      data: update,
      overrideAccess: true,
    })
  }

  return summary
}

export async function runWorkerOnce(payload: Payload): Promise<WorkerRunSummary> {
  const notifications = await processNotifications(payload)
  const webhooks = await processWebhookDeliveries(payload)
  return {
    notificationsProcessed: notifications.notificationsProcessed,
    notificationsSent: notifications.notificationsSent,
    notificationsFailed: notifications.notificationsFailed,
    webhooksProcessed: webhooks.webhooksProcessed,
    webhooksSent: webhooks.webhooksSent,
    webhooksFailed: webhooks.webhooksFailed,
  }
}
