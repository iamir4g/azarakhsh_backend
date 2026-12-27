import { NextResponse, type NextRequest } from 'next/server'

import {
  getArticle,
  getSettings,
  listArticleCategories,
  listArticles,
  listRedirects,
} from '@/api/handlers/content'
import {
  getBrand,
  getCategory,
  getProduct,
  listBrands,
  listCategories,
  listProducts,
} from '@/api/handlers/catalog'
import { submitContact } from '@/api/handlers/contact'
import {
  adjustShopInventory,
  getShopInventory,
  getShopProduct,
  getShopVariant,
  listShopProducts,
} from '@/api/handlers/shop'
import { health, internalRevalidate } from '@/api/handlers/system'
import type { ApiHandler } from '@/api/types'
import { applyCors, isLocale, jsonError } from '@/lib/api/http'

type Route = {
  method: 'GET' | 'POST'
  pattern: string[]
  handler: ApiHandler
}

const routes: Route[] = [
  { method: 'GET', pattern: ['health'], handler: health },
  { method: 'GET', pattern: [':locale', 'settings'], handler: getSettings },
  { method: 'GET', pattern: [':locale', 'brands'], handler: listBrands },
  { method: 'GET', pattern: [':locale', 'brands', ':slug'], handler: getBrand },
  { method: 'GET', pattern: [':locale', 'categories'], handler: listCategories },
  { method: 'GET', pattern: [':locale', 'categories', ':slug'], handler: getCategory },
  { method: 'GET', pattern: [':locale', 'products'], handler: listProducts },
  { method: 'GET', pattern: [':locale', 'products', ':slug'], handler: getProduct },
  { method: 'GET', pattern: [':locale', 'articles'], handler: listArticles },
  { method: 'GET', pattern: [':locale', 'articles', ':slug'], handler: getArticle },
  { method: 'GET', pattern: [':locale', 'article-categories'], handler: listArticleCategories },
  { method: 'GET', pattern: ['redirects'], handler: listRedirects },
  { method: 'POST', pattern: [':locale', 'contact'], handler: submitContact },
  { method: 'POST', pattern: ['internal', 'revalidate'], handler: internalRevalidate },
  // Shop service endpoints (Bearer SERVICE_TOKEN)
  { method: 'GET', pattern: ['shop', 'variants', ':sku'], handler: getShopVariant },
  { method: 'GET', pattern: ['shop', ':locale', 'variants', ':sku'], handler: getShopVariant },
  { method: 'GET', pattern: ['shop', ':locale', 'products'], handler: listShopProducts },
  { method: 'GET', pattern: ['shop', ':locale', 'products', ':slug'], handler: getShopProduct },
  { method: 'GET', pattern: ['shop', 'inventory'], handler: getShopInventory },
  { method: 'POST', pattern: ['shop', 'inventory', 'adjust'], handler: adjustShopInventory },
]

function matchRoute(pattern: string[], segments: string[]): Record<string, string> | null {
  if (pattern.length !== segments.length) return null
  const params: Record<string, string> = {}
  for (let i = 0; i < pattern.length; i += 1) {
    const p = pattern[i]
    const s = segments[i]
    if (p.startsWith(':')) {
      params[p.slice(1)] = decodeURIComponent(s)
    } else if (p !== s) {
      return null
    }
  }
  return params
}

export async function handleApiRequest(req: NextRequest, segments: string[]): Promise<NextResponse> {
  if (req.method === 'OPTIONS') {
    return applyCors(new NextResponse(null, { status: 204 }), req)
  }

  const url = new URL(req.url)
  let pathMatched = false
  for (const route of routes) {
    const params = matchRoute(route.pattern, segments)
    if (!params) continue
    pathMatched = true
    if (route.method !== req.method) continue

    const locale = params.locale
    if (locale !== undefined && !isLocale(locale)) {
      return applyCors(jsonError('NOT_FOUND', 'زبان درخواستی پشتیبانی نمی‌شود.', 404), req)
    }

    try {
      const response = await route.handler({
        req,
        url,
        locale: (locale ?? 'fa') as never,
        params,
      })
      return applyCors(response, req)
    } catch (error) {
      console.error('[api/v1] unhandled error', error)
      return applyCors(jsonError('INTERNAL', 'خطای داخلی سرور رخ داد.', 500), req)
    }
  }

  if (pathMatched) {
    return applyCors(jsonError('METHOD_NOT_ALLOWED', 'متد درخواست پشتیبانی نمی‌شود.', 405), req)
  }
  return applyCors(jsonError('NOT_FOUND', 'مسیر موردنظر یافت نشد.', 404), req)
}
