import type { Where } from 'payload'

import type { ApiHandler } from '@/api/types'
import { buildAlternates, getChannel, paginationMeta, publishedChannelWhere, relationId } from '@/api/helpers'
import {
  brandToDto,
  categoryToDto,
  categoryRefFrom,
  productCardToDto,
  productDetailToDto,
  variantToDto,
  type CategoryDto,
  type CategoryRef,
} from '@/lib/api/dto'
import { jsonError, jsonOk, parsePagination, withCacheHeaders } from '@/lib/api/http'
import { LOCALES } from '@/lib/constants'
import { getPayloadClient } from '@/lib/payload'

function resolveSort(value: string | null): string {
  switch (value) {
    case 'oldest':
      return 'createdAt'
    case 'name':
      return 'name'
    case 'name-desc':
      return '-name'
    case 'newest':
    default:
      return '-createdAt'
  }
}

export const listBrands: ApiHandler = async ({ url, locale }) => {
  const payload = await getPayloadClient()
  const channel = getChannel(url)
  const result = await payload.find({
    collection: 'brands',
    locale,
    where: publishedChannelWhere(channel),
    sort: 'order',
    depth: 1,
    limit: 200,
    pagination: false,
    overrideAccess: true,
  })
  const data = result.docs.map((doc) => brandToDto(doc)).filter(Boolean)
  return withCacheHeaders(jsonOk(data))
}

export const getBrand: ApiHandler = async ({ url, locale, params }) => {
  const payload = await getPayloadClient()
  const channel = getChannel(url)
  const slug = params.slug
  const found = await payload.find({
    collection: 'brands',
    locale,
    where: {
      and: [publishedChannelWhere(channel), { slug: { equals: slug } }],
    },
    depth: 1,
    limit: 1,
    overrideAccess: true,
  })
  const doc = found.docs[0]
  const brand = brandToDto(doc)
  if (!doc || !brand) return jsonError('NOT_FOUND', 'برند موردنظر یافت نشد.', 404)

  const products = await payload.find({
    collection: 'products',
    locale,
    where: {
      and: [publishedChannelWhere(channel), { brand: { equals: doc.id } }],
    },
    sort: '-createdAt',
    depth: 1,
    limit: 12,
    overrideAccess: true,
  })

  return withCacheHeaders(
    jsonOk({
      ...brand,
      products: products.docs.map((p) => productCardToDto(p)).filter(Boolean),
    }),
  )
}

type CategoryNode = { id: string | number; slug: string; name: string; parentId: string | number | null }

async function getAllCategoriesMinimal(locale: string): Promise<CategoryNode[]> {
  const payload = await getPayloadClient()
  const result = await payload.find({
    collection: 'categories',
    locale: locale as never,
    where: { _status: { equals: 'published' } },
    depth: 0,
    limit: 1000,
    pagination: false,
    overrideAccess: true,
    sort: 'order',
  })
  return result.docs.map((doc) => ({
    id: doc.id,
    slug: doc.slug,
    name: doc.name,
    parentId: relationId(doc.parent),
  }))
}

function collectDescendantIds(nodes: CategoryNode[], rootId: string | number): Array<string | number> {
  const result: Array<string | number> = [rootId]
  let frontier = [rootId]
  while (frontier.length > 0) {
    const next: Array<string | number> = []
    for (const node of nodes) {
      if (node.parentId !== null && frontier.some((id) => String(id) === String(node.parentId))) {
        next.push(node.id)
        result.push(node.id)
      }
    }
    frontier = next
  }
  return result
}

function buildBreadcrumb(nodes: CategoryNode[], id: string | number): CategoryRef[] {
  const chain: CategoryRef[] = []
  let current = nodes.find((node) => String(node.id) === String(id))
  const guard = new Set<string>()
  while (current && !guard.has(String(current.id))) {
    guard.add(String(current.id))
    chain.unshift({ id: current.id, slug: current.slug, name: current.name })
    current =
      current.parentId !== null
        ? nodes.find((node) => String(node.id) === String(current?.parentId))
        : undefined
  }
  return chain
}

export const listCategories: ApiHandler = async ({ url, locale }) => {
  const payload = await getPayloadClient()
  const channel = getChannel(url)
  const result = await payload.find({
    collection: 'categories',
    locale,
    where: publishedChannelWhere(channel),
    sort: 'order',
    depth: 1,
    limit: 500,
    pagination: false,
    overrideAccess: true,
  })

  const dtos = result.docs
    .map((doc) => {
      const dto = categoryToDto(doc, { children: [] })
      return dto ? { ...dto, parentId: relationId(doc.parent) } : null
    })
    .filter((item): item is CategoryDto & { parentId: string | number | null } => item !== null)

  const includeTree = url.searchParams.get('tree') !== '0'
  if (!includeTree) {
    return withCacheHeaders(jsonOk(dtos.map(({ parentId: _parentId, ...rest }) => rest)))
  }

  const byId = new Map<string, CategoryDto & { parentId: string | number | null }>()
  for (const dto of dtos) byId.set(String(dto.id), dto)

  const roots: CategoryDto[] = []
  for (const dto of dtos) {
    const parentKey = dto.parentId !== null ? String(dto.parentId) : null
    if (parentKey && byId.has(parentKey)) {
      const parent = byId.get(parentKey)!
      parent.children = parent.children ?? []
      parent.children.push(dto)
    } else {
      roots.push(dto)
    }
  }

  return withCacheHeaders(jsonOk(roots))
}

export const getCategory: ApiHandler = async ({ url, locale, params }) => {
  const payload = await getPayloadClient()
  const channel = getChannel(url)
  const slug = params.slug
  const found = await payload.find({
    collection: 'categories',
    locale,
    where: {
      and: [publishedChannelWhere(channel), { slug: { equals: slug } }],
    },
    depth: 1,
    limit: 1,
    overrideAccess: true,
  })
  const doc = found.docs[0]
  if (!doc) return jsonError('NOT_FOUND', 'دسته‌بندی موردنظر یافت نشد.', 404)

  const nodes = await getAllCategoriesMinimal(locale)
  const breadcrumb = buildBreadcrumb(nodes, doc.id)
  const childrenResult = await payload.find({
    collection: 'categories',
    locale,
    where: {
      and: [publishedChannelWhere(channel), { parent: { equals: doc.id } }],
    },
    sort: 'order',
    depth: 1,
    limit: 100,
    pagination: false,
    overrideAccess: true,
  })
  const children = childrenResult.docs
    .map((child) => categoryToDto(child))
    .filter((child): child is CategoryDto => child !== null)

  const dto = categoryToDto(doc, { breadcrumb, children })
  if (!dto) return jsonError('NOT_FOUND', 'دسته‌بندی موردنظر یافت نشد.', 404)

  return withCacheHeaders(jsonOk(dto))
}

export const listProducts: ApiHandler = async ({ url, locale }) => {
  const payload = await getPayloadClient()
  const channel = getChannel(url)
  const { page, limit } = parsePagination(url, 24, 100)

  const filters: Where[] = [publishedChannelWhere(channel)]

  const categorySlug = url.searchParams.get('category')
  if (categorySlug) {
    const nodes = await getAllCategoriesMinimal(locale)
    const target = nodes.find((node) => node.slug === categorySlug)
    if (!target) {
      return withCacheHeaders(jsonOk([], paginationMeta(page, limit, 0)))
    }
    const includeChildren = url.searchParams.get('includeChildren') !== '0'
    const ids = includeChildren ? collectDescendantIds(nodes, target.id) : [target.id]
    filters.push({ category: { in: ids } })
  }

  const brandSlug = url.searchParams.get('brand')
  if (brandSlug) {
    const brands = await payload.find({
      collection: 'brands',
      locale,
      where: {
        and: [
          { _status: { equals: 'published' } },
          { slug: { equals: brandSlug } },
        ],
      },
      depth: 0,
      limit: 1,
      overrideAccess: true,
    })
    const brand = brands.docs[0]
    if (!brand) {
      return withCacheHeaders(jsonOk([], paginationMeta(page, limit, 0)))
    }
    filters.push({ brand: { equals: brand.id } })
  }

  const q = url.searchParams.get('q')?.trim()
  if (q) {
    filters.push({
      or: [{ name: { like: q } }, { shortDescription: { like: q } }],
    })
  }

  const result = await payload.find({
    collection: 'products',
    locale,
    where: { and: filters },
    sort: resolveSort(url.searchParams.get('sort')),
    page,
    limit,
    depth: 1,
    overrideAccess: true,
  })

  return withCacheHeaders(
    jsonOk(
      result.docs.map((doc) => productCardToDto(doc)).filter(Boolean),
      paginationMeta(page, limit, result.totalDocs),
    ),
  )
}

export const getProduct: ApiHandler = async ({ url, locale, params }) => {
  const payload = await getPayloadClient()
  const channel = getChannel(url)
  const slug = params.slug
  const found = await payload.find({
    collection: 'products',
    locale,
    where: {
      and: [publishedChannelWhere(channel), { slug: { equals: slug } }],
    },
    depth: 1,
    limit: 1,
    overrideAccess: true,
  })
  const doc = found.docs[0]
  if (!doc) return jsonError('NOT_FOUND', 'محصول موردنظر یافت نشد.', 404)

  const relatedIds = Array.isArray(doc.relatedProducts)
    ? doc.relatedProducts.map((item) => relationId(item)).filter((id): id is string | number => id !== null)
    : []

  let relatedDocs: Array<Record<string, unknown>> = []
  if (relatedIds.length > 0) {
    const rel = await payload.find({
      collection: 'products',
      locale,
      where: {
        and: [
          publishedChannelWhere(channel),
          { id: { in: relatedIds } },
          { id: { not_equals: doc.id } },
        ],
      },
      depth: 1,
      limit: 8,
      overrideAccess: true,
    })
    relatedDocs = rel.docs as unknown as Array<Record<string, unknown>>
  }
  if (relatedDocs.length === 0 && doc.category) {
    const categoryId = relationId(doc.category)
    if (categoryId) {
      const rel = await payload.find({
        collection: 'products',
        locale,
        where: {
          and: [
            publishedChannelWhere(channel),
            { category: { equals: categoryId } },
            { id: { not_equals: doc.id } },
          ],
        },
        depth: 1,
        limit: 4,
        overrideAccess: true,
      })
      relatedDocs = rel.docs as unknown as Array<Record<string, unknown>>
    }
  }

  const variantsRes = await payload.find({
    collection: 'product-variants',
    locale,
    where: { product: { equals: doc.id } },
    depth: 0,
    limit: 100,
    pagination: false,
    overrideAccess: true,
  })

  const alternates = await buildAlternates(payload, 'products', doc.id, (s, loc) => `/${loc}/products/${s}`)

  const dto = productDetailToDto(doc, {
    related: relatedDocs.map((item) => productCardToDto(item)).filter(Boolean) as never,
    variants: variantsRes.docs.map((v) => variantToDto(v)).filter(Boolean) as never,
    alternates,
  })
  if (!dto) return jsonError('NOT_FOUND', 'محصول موردنظر یافت نشد.', 404)

  return withCacheHeaders(jsonOk(dto))
}

export const listProductLocales = async (): Promise<string[]> => [...LOCALES]
