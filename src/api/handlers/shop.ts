import type { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'

import { getProduct, listProducts } from '@/api/handlers/catalog'
import type { ApiHandler } from '@/api/types'
import { variantToDto } from '@/lib/api/dto'
import { jsonError, jsonOk } from '@/lib/api/http'
import { getPayloadClient } from '@/lib/payload'

export function isServiceAuthorized(req: Request): boolean {
  const token = process.env.SERVICE_TOKEN
  if (!token) return false
  const header = req.headers.get('authorization') || ''
  return header === `Bearer ${token}`
}

function unauthorized(): NextResponse {
  return jsonError('UNAUTHORIZED', 'توکن سرویس معتبر نیست.', 401)
}

function withShopChannel(req: NextRequest, url: URL): { req: NextRequest; url: URL } {
  const shopUrl = new URL(url.toString())
  shopUrl.searchParams.set('channel', 'shop')
  return { req, url: shopUrl }
}

export const getShopVariant: ApiHandler = async ({ req, locale, params }) => {
  if (!isServiceAuthorized(req)) return unauthorized()

  const payload = await getPayloadClient()
  const sku = params.sku

  const variants = await payload.find({
    collection: 'product-variants',
    locale,
    where: { sku: { equals: sku } },
    depth: 2,
    limit: 1,
    overrideAccess: true,
  })
  const variantDoc = variants.docs[0]
  if (!variantDoc) return jsonError('NOT_FOUND', 'واریانت موردنظر یافت نشد.', 404)

  const variant = variantToDto(variantDoc)
  if (!variant) return jsonError('NOT_FOUND', 'واریانت موردنظر یافت نشد.', 404)

  const productDoc =
    variantDoc.product && typeof variantDoc.product === 'object'
      ? (variantDoc.product as unknown as Record<string, unknown>)
      : null

  const pricesRes = await payload.find({
    collection: 'prices',
    where: {
      and: [{ variant: { equals: variantDoc.id } }, { active: { equals: true } }],
    },
    depth: 0,
    limit: 100,
    pagination: false,
    overrideAccess: true,
  })

  const inventoryRes = await payload.find({
    collection: 'inventory-items',
    where: { variant: { equals: variantDoc.id } },
    depth: 0,
    limit: 100,
    pagination: false,
    overrideAccess: true,
  })

  return jsonOk({
    variant,
    product: productDoc
      ? {
          id: productDoc.id,
          slug: productDoc.slug,
          name: productDoc.name,
          status: productDoc._status,
          channels: productDoc.channels ?? [],
        }
      : null,
    prices: pricesRes.docs.map((price) => ({
      currency: price.currency,
      channel: price.channel,
      amount: price.amount,
      compareAtAmount: price.compareAtAmount ?? null,
      taxIncluded: Boolean(price.taxIncluded),
    })),
    inventory: inventoryRes.docs.map((item) => ({
      location: item.location,
      quantity: item.quantity,
      reserved: item.reserved ?? 0,
      available: Math.max(0, (item.quantity ?? 0) - (item.reserved ?? 0)),
      trackStock: Boolean(item.trackStock),
      allowBackorder: Boolean(item.allowBackorder),
    })),
  })
}

export const listShopProducts: ApiHandler = async (ctx) => {
  if (!isServiceAuthorized(ctx.req)) return unauthorized()
  const { req, url } = withShopChannel(ctx.req, ctx.url)
  return listProducts({ ...ctx, req, url })
}

export const getShopProduct: ApiHandler = async (ctx) => {
  if (!isServiceAuthorized(ctx.req)) return unauthorized()
  const { req, url } = withShopChannel(ctx.req, ctx.url)
  return getProduct({ ...ctx, req, url })
}

export const getShopInventory: ApiHandler = async ({ req, url }) => {
  if (!isServiceAuthorized(req)) return unauthorized()
  const sku = url.searchParams.get('sku')
  if (!sku) return jsonError('VALIDATION_ERROR', 'پارامتر sku الزامی است.', 422, { sku: 'الزامی' })

  const payload = await getPayloadClient()
  const variants = await payload.find({
    collection: 'product-variants',
    where: { sku: { equals: sku } },
    depth: 0,
    limit: 1,
    overrideAccess: true,
  })
  const variant = variants.docs[0]
  if (!variant) return jsonError('NOT_FOUND', 'واریانت موردنظر یافت نشد.', 404)

  const items = await payload.find({
    collection: 'inventory-items',
    where: { variant: { equals: variant.id } },
    depth: 0,
    limit: 100,
    pagination: false,
    overrideAccess: true,
  })

  return jsonOk({
    sku,
    variantId: variant.id,
    items: items.docs.map((item) => ({
      id: item.id,
      location: item.location,
      quantity: item.quantity,
      reserved: item.reserved ?? 0,
      available: Math.max(0, (item.quantity ?? 0) - (item.reserved ?? 0)),
      trackStock: Boolean(item.trackStock),
      allowBackorder: Boolean(item.allowBackorder),
    })),
  })
}

const adjustSchema = z.object({
  sku: z.string().trim().min(1, 'sku الزامی است'),
  location: z.string().trim().min(1).max(80).optional(),
  delta: z.number().int().refine((value) => value !== 0, 'delta نباید صفر باشد'),
  reason: z.enum(['sale', 'return', 'adjustment', 'import']).default('adjustment'),
  ref: z.string().trim().max(120).optional(),
  note: z.string().trim().max(500).optional(),
})

export const adjustShopInventory: ApiHandler = async ({ req }) => {
  if (!isServiceAuthorized(req)) return unauthorized()

  let body: unknown
  try {
    body = await req.json()
  } catch {
    return jsonError('VALIDATION_ERROR', 'بدنه درخواست معتبر نیست.', 400)
  }
  const parsed = adjustSchema.safeParse(body)
  if (!parsed.success) {
    const fields: Record<string, string> = {}
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? 'form')
      if (!fields[key]) fields[key] = issue.message
    }
    return jsonError('VALIDATION_ERROR', 'لطفاً خطاهای درخواست را برطرف کنید.', 422, fields)
  }
  const input = parsed.data
  const location = input.location || 'main'

  const payload = await getPayloadClient()
  const variants = await payload.find({
    collection: 'product-variants',
    where: { sku: { equals: input.sku } },
    depth: 0,
    limit: 1,
    overrideAccess: true,
  })
  const variant = variants.docs[0]
  if (!variant) return jsonError('NOT_FOUND', 'واریانت موردنظر یافت نشد.', 404)

  const existingItems = await payload.find({
    collection: 'inventory-items',
    where: {
      and: [{ variant: { equals: variant.id } }, { location: { equals: location } }],
    },
    depth: 0,
    limit: 1,
    overrideAccess: true,
  })
  const existing = existingItems.docs[0]

  let updatedItem
  if (existing) {
    const nextQuantity = (existing.quantity ?? 0) + input.delta
    if (nextQuantity < 0) {
      return jsonError('VALIDATION_ERROR', 'موجودی کافی نیست.', 422, {
        delta: `موجودی فعلی ${existing.quantity ?? 0} است`,
      })
    }
    updatedItem = await payload.update({
      collection: 'inventory-items',
      id: existing.id,
      data: { quantity: nextQuantity },
      overrideAccess: true,
    })
  } else {
    if (input.delta < 0) {
      return jsonError('VALIDATION_ERROR', 'برای این واریانت و انبار موجودی ثبت نشده است.', 422, {
        delta: 'موجودی منفی مجاز نیست',
      })
    }
    updatedItem = await payload.create({
      collection: 'inventory-items',
      data: {
        variant: variant.id,
        location,
        quantity: input.delta,
        reserved: 0,
        trackStock: true,
        allowBackorder: false,
      },
      overrideAccess: true,
    })
  }

  const movement = await payload.create({
    collection: 'inventory-movements',
    data: {
      variant: variant.id,
      location,
      delta: input.delta,
      reason: input.reason,
      ref: input.ref,
      note: input.note,
    },
    overrideAccess: true,
  })

  return jsonOk({
    sku: input.sku,
    location,
    quantity: updatedItem.quantity,
    movementId: movement.id,
  })
}
