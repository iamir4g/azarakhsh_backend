import type { Payload, Where } from 'payload'

import { LOCALES, type Locale } from '@/lib/constants'

export type Alternates = Record<string, { slug: string; path: string }>

export async function buildAlternates(
  payload: Payload,
  collection: 'products' | 'articles' | 'categories' | 'brands' | 'article-categories',
  id: string | number,
  makePath: (slug: string, locale: Locale) => string,
): Promise<Alternates> {
  try {
    const doc = (await payload.findByID({
      collection,
      id,
      locale: 'all',
      depth: 0,
      overrideAccess: true,
      disableErrors: true,
    })) as Record<string, unknown> | null
    const slugMap = doc?.slug
    const result: Alternates = {}
    if (slugMap && typeof slugMap === 'object') {
      for (const locale of LOCALES) {
        const slug = (slugMap as Record<string, unknown>)[locale]
        if (typeof slug === 'string' && slug.length > 0) {
          result[locale] = { slug, path: makePath(slug, locale) }
        }
      }
    }
    return result
  } catch {
    return {}
  }
}

export function getChannel(url: URL): 'site' | 'shop' {
  return url.searchParams.get('channel') === 'shop' ? 'shop' : 'site'
}

export function publishedChannelWhere(channel: 'site' | 'shop'): Where {
  return {
    and: [
      { _status: { equals: 'published' } },
      { channels: { in: [channel] } },
    ],
  }
}

export function relationId(value: unknown): string | number | null {
  if (typeof value === 'string' || typeof value === 'number') return value
  if (value && typeof value === 'object') {
    const id = (value as { id?: string | number }).id
    return id ?? null
  }
  return null
}

export function paginationMeta(page: number, limit: number, total: number) {
  return {
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  }
}
