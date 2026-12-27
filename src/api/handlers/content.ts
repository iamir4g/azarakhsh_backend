import type { Where } from 'payload'

import type { ApiHandler } from '@/api/types'
import { buildAlternates, getChannel, paginationMeta, publishedChannelWhere, relationId } from '@/api/helpers'
import {
  articleCardToDto,
  articleCategoryToDto,
  articleDetailToDto,
  mediaToDto,
  seoToDto,
  type ArticleCardDto,
  type ArticleCategoryDto,
} from '@/lib/api/dto'
import { jsonError, jsonOk, parsePagination, withCacheHeaders } from '@/lib/api/http'
import { getPayloadClient } from '@/lib/payload'

function rec(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {}
}

function relationDocsFromSetting(value: unknown): Array<Record<string, unknown>> {
  if (!Array.isArray(value)) return []
  return value.filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === 'object')
}

export const getSettings: ApiHandler = async ({ locale }) => {
  const payload = await getPayloadClient()
  const doc = (await payload.findGlobal({
    slug: 'site-settings',
    locale,
    depth: 1,
  })) as unknown as Record<string, unknown>

  const geo = rec(doc.geo)
  const defaultSeo = rec(doc.defaultSeo)

  const data = {
    companyName: doc.companyName ?? null,
    legalName: doc.legalName ?? null,
    tagline: doc.tagline ?? null,
    description: doc.description ?? null,
    logo: mediaToDto(doc.logo),
    address: doc.address ?? null,
    phones: relationDocsFromSetting(doc.phones).map((item) => ({
      label: item.label ?? null,
      number: item.number ?? null,
    })),
    emails: relationDocsFromSetting(doc.emails).map((item) => ({
      label: item.label ?? null,
      address: item.address ?? null,
    })),
    socials: relationDocsFromSetting(doc.socials).map((item) => ({
      platform: item.platform ?? null,
      url: item.url ?? null,
    })),
    geo: {
      lat: typeof geo.lat === 'number' ? geo.lat : null,
      lng: typeof geo.lng === 'number' ? geo.lng : null,
      country: geo.country ?? null,
      region: geo.region ?? null,
      city: geo.city ?? null,
    },
    areaServed: relationDocsFromSetting(doc.areaServed).map((item) => ({
      code: item.code ?? null,
      name: item.name ?? null,
    })),
    storeUrl: doc.storeUrl ?? null,
    storeCtaLabel: doc.storeCtaLabel ?? null,
    defaultSeo: {
      title: defaultSeo.title ?? null,
      description: defaultSeo.description ?? null,
      ogImage: mediaToDto(defaultSeo.ogImage),
    },
  }

  return withCacheHeaders(jsonOk(data), 120)
}

export const listArticleCategories: ApiHandler = async ({ locale }) => {
  const payload = await getPayloadClient()
  const result = await payload.find({
    collection: 'article-categories',
    locale,
    where: { _status: { equals: 'published' } },
    sort: 'order',
    depth: 0,
    limit: 200,
    pagination: false,
    overrideAccess: true,
  })
  const data = result.docs
    .map((doc) => articleCategoryToDto(doc))
    .filter((doc): doc is ArticleCategoryDto => doc !== null)
  return withCacheHeaders(jsonOk(data))
}

export const listArticles: ApiHandler = async ({ url, locale }) => {
  const payload = await getPayloadClient()
  const channel = getChannel(url)
  const { page, limit } = parsePagination(url, 12, 50)

  const filters: Where[] = [publishedChannelWhere(channel)]

  const categorySlug = url.searchParams.get('category')
  if (categorySlug) {
    const cats = await payload.find({
      collection: 'article-categories',
      locale,
      where: {
        and: [{ _status: { equals: 'published' } }, { slug: { equals: categorySlug } }],
      },
      depth: 0,
      limit: 1,
      overrideAccess: true,
    })
    const cat = cats.docs[0]
    if (!cat) return withCacheHeaders(jsonOk([], paginationMeta(page, limit, 0)))
    filters.push({ category: { equals: cat.id } })
  }

  const tagSlug = url.searchParams.get('tag')
  if (tagSlug) {
    const tags = await payload.find({
      collection: 'tags',
      locale,
      where: { slug: { equals: tagSlug } },
      depth: 0,
      limit: 1,
      overrideAccess: true,
    })
    const tag = tags.docs[0]
    if (!tag) return withCacheHeaders(jsonOk([], paginationMeta(page, limit, 0)))
    filters.push({ tags: { in: [tag.id] } })
  }

  const q = url.searchParams.get('q')?.trim()
  if (q) {
    filters.push({ or: [{ title: { like: q } }, { excerpt: { like: q } }] })
  }

  const result = await payload.find({
    collection: 'articles',
    locale,
    where: { and: filters },
    sort: '-publishedAt',
    page,
    limit,
    depth: 1,
    overrideAccess: true,
  })

  return withCacheHeaders(
    jsonOk(
      result.docs.map((doc) => articleCardToDto(doc)).filter(Boolean),
      paginationMeta(page, limit, result.totalDocs),
    ),
  )
}

export const getArticle: ApiHandler = async ({ url, locale, params }) => {
  const payload = await getPayloadClient()
  const channel = getChannel(url)
  const slug = params.slug

  const found = await payload.find({
    collection: 'articles',
    locale,
    where: {
      and: [publishedChannelWhere(channel), { slug: { equals: slug } }],
    },
    depth: 1,
    limit: 1,
    overrideAccess: true,
  })
  const doc = found.docs[0]
  if (!doc) return jsonError('NOT_FOUND', 'مقاله موردنظر یافت نشد.', 404)

  const relatedIds = Array.isArray(doc.relatedArticles)
    ? doc.relatedArticles
        .map((item) => relationId(item))
        .filter((id): id is string | number => id !== null)
    : []

  let relatedDocs: Array<Record<string, unknown>> = []
  if (relatedIds.length > 0) {
    const rel = await payload.find({
      collection: 'articles',
      locale,
      where: {
        and: [
          publishedChannelWhere(channel),
          { id: { in: relatedIds } },
          { id: { not_equals: doc.id } },
        ],
      },
      depth: 1,
      limit: 6,
      overrideAccess: true,
    })
    relatedDocs = rel.docs as unknown as Array<Record<string, unknown>>
  }
  if (relatedDocs.length === 0 && doc.category) {
    const categoryId = relationId(doc.category)
    if (categoryId) {
      const rel = await payload.find({
        collection: 'articles',
        locale,
        where: {
          and: [
            publishedChannelWhere(channel),
            { category: { equals: categoryId } },
            { id: { not_equals: doc.id } },
          ],
        },
        depth: 1,
        limit: 3,
        overrideAccess: true,
      })
      relatedDocs = rel.docs as unknown as Array<Record<string, unknown>>
    }
  }

  const alternates = await buildAlternates(payload, 'articles', doc.id, (s, loc) => `/${loc}/articles/${s}`)

  const dto = articleDetailToDto(doc, {
    related: relatedDocs.map((item) => articleCardToDto(item)).filter(Boolean) as ArticleCardDto[],
    alternates,
  })
  if (!dto) return jsonError('NOT_FOUND', 'مقاله موردنظر یافت نشد.', 404)

  return withCacheHeaders(jsonOk(dto))
}

export const listRedirects: ApiHandler = async () => {
  const payload = await getPayloadClient()
  const result = await payload.find({
    collection: 'redirects',
    where: { active: { equals: true } },
    depth: 0,
    limit: 1000,
    pagination: false,
    overrideAccess: true,
  })
  const data = result.docs.map((doc) => ({
    fromPath: doc.fromPath,
    toPath: doc.toPath,
    statusCode: Number(doc.statusCode) === 302 ? 302 : 301,
    locale: doc.locale ?? null,
  }))
  return withCacheHeaders(jsonOk(data), 300)
}

export const unusedSeo = seoToDto
