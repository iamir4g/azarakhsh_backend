import { z } from 'zod'

import type { ApiHandler } from '@/api/types'
import { jsonError, jsonOk } from '@/lib/api/http'
import { verifySignature } from '@/lib/api/hmac'
import { getPayloadClient } from '@/lib/payload'

export const health: ApiHandler = async () => {
  try {
    const payload = await getPayloadClient()
    await payload.count({ collection: 'users', overrideAccess: true })
    return jsonOk({ status: 'ok', db: true })
  } catch {
    return jsonOk({ status: 'degraded', db: false }, undefined, 503)
  }
}

const revalidateSchema = z.object({
  tags: z.array(z.string().trim().min(1).max(200)).min(1).max(100),
  target: z.enum(['site', 'shop', 'custom']).default('site'),
})

export const internalRevalidate: ApiHandler = async ({ req }) => {
  const secret = process.env.REVALIDATE_SECRET
  const rawBody = await req.text()
  const signature = req.headers.get('x-signature')
  if (!secret || !verifySignature(secret, rawBody, signature)) {
    return jsonError('UNAUTHORIZED', 'امضای درخواست معتبر نیست.', 401)
  }

  let body: unknown
  try {
    body = JSON.parse(rawBody)
  } catch {
    return jsonError('VALIDATION_ERROR', 'بدنه درخواست معتبر نیست.', 400)
  }
  const parsed = revalidateSchema.safeParse(body)
  if (!parsed.success) {
    return jsonError('VALIDATION_ERROR', 'فهرست تگ‌ها معتبر نیست.', 422)
  }

  const payload = await getPayloadClient()
  const created = await payload.create({
    collection: 'webhook-deliveries',
    data: {
      target: parsed.data.target,
      event: 'internal.revalidate',
      tags: parsed.data.tags,
      payload: { tags: parsed.data.tags },
      status: 'pending',
      attempts: 0,
    },
    overrideAccess: true,
  })

  return jsonOk({ id: created.id, queued: parsed.data.tags.length }, undefined, 202)
}
