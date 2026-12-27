import { signPayload } from '@/lib/api/hmac'

import type { ContactSnapshot, SendResult } from './types'

export async function sendWebhook(
  event: string,
  submission: ContactSnapshot,
): Promise<SendResult> {
  const url = process.env.WEBHOOK_URL
  if (!url) {
    return { ok: false, skipped: true, error: 'WEBHOOK_URL تنظیم نشده است.' }
  }
  const secret = process.env.WEBHOOK_SECRET || ''
  const body = JSON.stringify({
    event,
    data: submission,
    timestamp: Date.now(),
  })

  try {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' }
    if (secret) headers['X-Signature'] = signPayload(secret, body)
    const response = await fetch(url, {
      method: 'POST',
      headers,
      body,
      signal: AbortSignal.timeout(15_000),
    })
    if (!response.ok) {
      return { ok: false, error: `webhook HTTP ${response.status}` }
    }
    return { ok: true, providerMessageId: `webhook:${response.status}` }
  } catch (error) {
    return {
      ok: false,
      error: `webhook: ${error instanceof Error ? error.message : String(error)}`,
    }
  }
}
