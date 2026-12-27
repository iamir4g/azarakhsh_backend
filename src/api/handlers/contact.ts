import { createHash } from 'node:crypto'
import { z } from 'zod'

import type { ApiHandler } from '@/api/types'
import { jsonError, jsonOk } from '@/lib/api/http'
import { checkRateLimit } from '@/lib/rate-limit'
import { getPayloadClient } from '@/lib/payload'

const contactSchema = z.object({
  name: z
    .string({ error: 'نام الزامی است' })
    .trim()
    .min(2, 'نام باید حداقل ۲ کاراکتر باشد')
    .max(120, 'نام بیش از حد طولانی است'),
  phone: z
    .string({ error: 'شماره تماس الزامی است' })
    .trim()
    .min(5, 'شماره تماس معتبر نیست')
    .max(30, 'شماره تماس معتبر نیست')
    .regex(/^[\d\s+\-()]{5,30}$/, 'شماره تماس معتبر نیست'),
  email: z
    .string()
    .trim()
    .max(200)
    .regex(/^$|^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'ایمیل معتبر نیست')
    .optional(),
  subject: z.string().trim().max(200).optional(),
  message: z
    .string({ error: 'متن پیام الزامی است' })
    .trim()
    .min(5, 'متن پیام باید حداقل ۵ کاراکتر باشد')
    .max(5000, 'متن پیام بیش از حد طولانی است'),
  website: z.string().max(500).optional(),
  country: z.string().trim().max(80).optional(),
  city: z.string().trim().max(80).optional(),
  sourcePage: z.string().trim().max(300).optional(),
  utm: z.record(z.string(), z.string()).optional(),
})

function getClientIp(req: Request): string {
  const forwarded = req.headers.get('x-forwarded-for')
  if (forwarded) return forwarded.split(',')[0].trim()
  return req.headers.get('x-real-ip') || 'unknown'
}

function hashIp(ip: string): string {
  return createHash('sha256')
    .update(`${ip}:${process.env.PAYLOAD_SECRET || 'anbs'}`)
    .digest('hex')
    .slice(0, 20)
}

export const submitContact: ApiHandler = async ({ req, locale }) => {
  const ip = getClientIp(req)
  const ipHash = hashIp(ip)

  const rate = checkRateLimit(`contact:${ipHash}`, 5, 15 * 60 * 1000)
  if (!rate.allowed) {
    const res = jsonError('RATE_LIMITED', 'تعداد درخواست‌ها زیاد است؛ بعداً دوباره تلاش کنید.', 429)
    res.headers.set('Retry-After', String(rate.retryAfterSeconds))
    return res
  }

  let body: unknown
  try {
    body = await req.json()
  } catch {
    return jsonError('VALIDATION_ERROR', 'بدنه درخواست معتبر نیست.', 400)
  }

  const parsed = contactSchema.safeParse(body)
  if (!parsed.success) {
    const fields: Record<string, string> = {}
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? 'form')
      if (!fields[key]) fields[key] = issue.message
    }
    return jsonError('VALIDATION_ERROR', 'لطفاً خطاهای فرم را برطرف کنید.', 422, fields)
  }

  const input = parsed.data

  // Honeypot: silently accept without storing.
  if (input.website && input.website.trim().length > 0) {
    return jsonOk({ id: null, status: 'received' }, undefined, 201)
  }

  const payload = await getPayloadClient()
  const created = await payload.create({
    collection: 'contact-submissions',
    data: {
      name: input.name,
      phone: input.phone,
      email: input.email || undefined,
      subject: input.subject || undefined,
      message: input.message,
      locale,
      country: input.country || undefined,
      city: input.city || undefined,
      sourcePage: input.sourcePage || undefined,
      utm: input.utm,
      status: 'new',
      priority: 'normal',
      meta: {
        ipHash,
        userAgent: (req.headers.get('user-agent') || '').slice(0, 500),
      },
    },
    overrideAccess: true,
  })

  return jsonOk({ id: created.id, status: 'received' }, undefined, 201)
}
