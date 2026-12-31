import type { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'

import { getProduct, listProducts } from '@/api/handlers/catalog'
import type { ApiHandler } from '@/api/types'
import { variantToDto } from '@/lib/api/dto'
import { jsonError, jsonOk } from '@/lib/api/http'
import type { Locale } from '@/lib/constants'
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

type VariantRow = Record<string, unknown>

/**
 * Variants live inside the Products collection as an embedded array, so a
 * variant is located by matching the nested `variants.sku` field.
 */
async function findVariantBySku(sku: string, locale: Locale) {
  const payload = await getPayloadClient()
  const result = await payload.find({
    collection: 'products',
    locale,
    where: { 'variants.sku': { equals: sku } },
    depth: 1,
    limit: 1,
    overrideAccess: true,
  })
  const productDoc = result.docs[0]
  if (!productDoc) return null
  const variants = Array.isArray(productDoc.variants) ? (productDoc.variants as VariantRow[]) : []
  const variant = variants.find((row) => row.sku === sku) ?? null
  if (!variant) return null
  return { payload, productDoc, variant }
}

export const getShopVariant: ApiHandler = async ({ req, locale, params }) => {
  if (!isServiceAuthorized(req)) return unauthorized()

  const found = await findVariantBySku(params.sku, locale)
  if (!found) return jsonError('NOT_FOUND', 'واریانت موردنظر یافت نشد.', 404)

  const variant = variantToDto(found.variant)
  if (!variant) return jsonError('NOT_FOUND', 'واریانت موردنظر یافت نشد.', 404)

  const product = found.productDoc as unknown as Record<string, unknown>

  return jsonOk({
    variant,
    product: {
      id: product.id,
      slug: product.slug,
      name: product.name,
      status: product._status,
      channels: product.channels ?? [],
    },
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

  const found = await findVariantBySku(sku, 'fa')
  if (!found) return jsonError('NOT_FOUND', 'واریانت موردنظر یافت نشد.', 404)

  const variant = variantToDto(found.variant)
  if (!variant) return jsonError('NOT_FOUND', 'واریانت موردنظر یافت نشد.', 404)

  return jsonOk({
    sku,
    variantId: variant.id,
    productId: found.productDoc.id,
    stock: variant.stock,
    reserved: variant.reserved,
    available: variant.available,
    inStock: variant.inStock,
    lowStockThreshold: variant.lowStockThreshold,
  })
}

const adjustSchema = z.object({
  sku: z.string().trim().min(1, 'sku الزامی است'),
  delta: z.number().int().refine((value) => value !== 0, 'delta نباید صفر باشد'),
  reason: z
    .enum(['purchase', 'sale', 'return', 'adjustment', 'transfer_in', 'transfer_out', 'damage'])
    .default('adjustment'),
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

  const found = await findVariantBySku(input.sku, 'fa')
  if (!found) return jsonError('NOT_FOUND', 'واریانت موردنظر یافت نشد.', 404)
  const { payload, productDoc, variant } = found

  const currentStock = Number(variant.stock ?? 0)
  const nextStock = currentStock + input.delta
  if (nextStock < 0) {
    return jsonError('VALIDATION_ERROR', 'موجودی کافی نیست.', 422, {
      delta: `موجودی فعلی ${currentStock} است`,
    })
  }

  const variants = (productDoc.variants as VariantRow[]).map((row) =>
    row.sku === input.sku ? { ...row, stock: nextStock } : row,
  )
  await payload.update({
    collection: 'products',
    id: productDoc.id,
    data: { variants } as never,
    overrideAccess: true,
  })

  const movement = await payload.create({
    collection: 'stock-movements',
    data: {
      product: productDoc.id,
      variantId: String(variant.id ?? ''),
      sku: input.sku,
      type: input.reason,
      quantity: input.delta,
      balanceAfter: nextStock,
      reference: input.ref,
      note: input.note,
    },
    overrideAccess: true,
  })

  return jsonOk({
    sku: input.sku,
    stock: nextStock,
    movementId: movement.id,
  })
}
