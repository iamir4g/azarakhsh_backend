type Doc = Record<string, unknown>

export type MediaSize = { url: string; width: number | null; height: number | null }

export type MediaDto = {
  id: string | number
  url: string
  alt: string
  caption: string | null
  width: number | null
  height: number | null
  mimeType: string | null
  filename: string | null
  sizes: {
    thumbnail?: MediaSize
    card?: MediaSize
    og?: MediaSize
  }
}

export type SeoDto = {
  title: string | null
  description: string | null
  ogImage: MediaDto | null
  noIndex: boolean
}

export type BrandRef = { id: string | number; slug: string; name: string }
export type CategoryRef = { id: string | number; slug: string; name: string }

export type BrandDto = BrandRef & {
  logo: MediaDto | null
  description: unknown
  website: string | null
  order: number
  seo: SeoDto
}

export type CategoryDto = CategoryRef & {
  description: unknown
  image: MediaDto | null
  parent: CategoryRef | null
  order: number
  breadcrumb: CategoryRef[]
  children?: CategoryDto[]
  seo: SeoDto
}

export type ProductCardDto = {
  id: string | number
  slug: string
  name: string
  shortDescription: string
  image: MediaDto | null
  brand: BrandRef | null
  category: CategoryRef | null
  updatedAt: string | null
}

export type ProductVariantDto = {
  id: string | number
  sku: string
  barcode: string | null
  options: Array<{ name: string; value: string }>
  price: number | null
  wholesalePrice: number | null
  compareAtPrice: number | null
  stock: number
  reserved: number
  available: number
  inStock: boolean
  lowStockThreshold: number
  weightGrams: number | null
  image: MediaDto | null
  isActive: boolean
}

export type ProductDetailDto = ProductCardDto & {
  description: unknown
  gallery: MediaDto[]
  specs: Array<{ label: string; value: string }>
  features: string[]
  datasheet: MediaDto | null
  related: ProductCardDto[]
  variants: ProductVariantDto[]
  channels: string[]
  seo: SeoDto
  alternates: Record<string, { slug: string; path: string }>
}

export type TagRef = { id: string | number; slug: string; name: string }
export type ArticleCategoryRef = { id: string | number; slug: string; name: string }

export type ArticleCardDto = {
  id: string | number
  slug: string
  title: string
  excerpt: string
  cover: MediaDto | null
  category: ArticleCategoryRef | null
  tags: TagRef[]
  author: { name: string | null } | null
  publishedAt: string | null
  updatedAt: string | null
}

export type ArticleDetailDto = ArticleCardDto & {
  content: unknown
  related: ArticleCardDto[]
  seo: SeoDto
  alternates: Record<string, { slug: string; path: string }>
}

export type ArticleCategoryDto = ArticleCategoryRef & {
  description: string | null
  order: number
  seo: SeoDto
}

function rec(value: unknown): Doc | null {
  return value && typeof value === 'object' && !Array.isArray(value) ? (value as Doc) : null
}

function str(value: unknown): string | null {
  return typeof value === 'string' && value.length > 0 ? value : null
}

function num(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null
}

function idOf(value: unknown): string | number | null {
  if (typeof value === 'string' || typeof value === 'number') return value
  const r = rec(value)
  return r ? ((r.id as string | number) ?? null) : null
}

export function mediaToDto(input: unknown): MediaDto | null {
  const m = rec(input)
  if (!m || typeof m.url !== 'string' || m.url.length === 0) return null

  const sizes = rec(m.sizes)
  const size = (name: string): MediaSize | undefined => {
    const s = rec(sizes?.[name])
    if (!s || typeof s.url !== 'string' || s.url.length === 0) return undefined
    return { url: s.url, width: num(s.width), height: num(s.height) }
  }

  return {
    id: (m.id as string | number) ?? '',
    url: m.url as string,
    alt: str(m.alt) ?? '',
    caption: str(m.caption),
    width: num(m.width),
    height: num(m.height),
    mimeType: str(m.mimeType),
    filename: str(m.filename),
    sizes: {
      thumbnail: size('thumbnail'),
      card: size('card'),
      og: size('og'),
    },
  }
}

export function mediaListToDto(input: unknown): MediaDto[] {
  if (!Array.isArray(input)) return []
  return input
    .map((item) => mediaToDto(item))
    .filter((item): item is MediaDto => item !== null)
}

export function seoToDto(input: unknown): SeoDto {
  const seo = rec(input) ?? {}
  return {
    title: str(seo.title),
    description: str(seo.description),
    ogImage: mediaToDto(seo.ogImage),
    noIndex: Boolean(seo.noIndex),
  }
}

export function brandRefFrom(input: unknown): BrandRef | null {
  const doc = rec(input)
  if (!doc || typeof doc.slug !== 'string') return null
  return {
    id: (doc.id as string | number) ?? '',
    slug: doc.slug,
    name: str(doc.name) ?? doc.slug,
  }
}

export function categoryRefFrom(input: unknown): CategoryRef | null {
  const doc = rec(input)
  if (!doc || typeof doc.slug !== 'string') return null
  return {
    id: (doc.id as string | number) ?? '',
    slug: doc.slug,
    name: str(doc.name) ?? doc.slug,
  }
}

export function brandToDto(input: unknown): BrandDto | null {
  const doc = rec(input)
  const ref = brandRefFrom(doc)
  if (!doc || !ref) return null
  return {
    ...ref,
    logo: mediaToDto(doc.logo),
    description: doc.description ?? null,
    website: str(doc.website),
    order: num(doc.order) ?? 0,
    seo: seoToDto(doc.seo),
  }
}

export function categoryToDto(
  input: unknown,
  extra: { breadcrumb?: CategoryRef[]; children?: CategoryDto[] } = {},
): CategoryDto | null {
  const doc = rec(input)
  const ref = categoryRefFrom(doc)
  if (!doc || !ref) return null
  return {
    ...ref,
    description: doc.description ?? null,
    image: mediaToDto(doc.image),
    parent: categoryRefFrom(doc.parent),
    order: num(doc.order) ?? 0,
    breadcrumb: extra.breadcrumb ?? [],
    ...(extra.children ? { children: extra.children } : {}),
    seo: seoToDto(doc.seo),
  }
}

function firstMediaOf(input: unknown): MediaDto | null {
  if (Array.isArray(input)) {
    return input.length > 0 ? mediaToDto(input[0]) : null
  }
  return mediaToDto(input)
}

export function productCardToDto(input: unknown): ProductCardDto | null {
  const doc = rec(input)
  if (!doc || typeof doc.slug !== 'string') return null
  return {
    id: (doc.id as string | number) ?? '',
    slug: doc.slug,
    name: str(doc.name) ?? doc.slug,
    shortDescription: str(doc.shortDescription) ?? '',
    image: firstMediaOf(doc.gallery),
    brand: brandRefFrom(doc.brand),
    category: categoryRefFrom(doc.category),
    updatedAt: str(doc.updatedAt),
  }
}

export function specsToDto(input: unknown): Array<{ label: string; value: string }> {
  if (!Array.isArray(input)) return []
  return input
    .map((item) => rec(item))
    .filter((item): item is Doc => item !== null)
    .map((item) => ({
      label: str(item.label) ?? '',
      value: str(item.value) ?? '',
    }))
    .filter((item) => item.label.length > 0 || item.value.length > 0)
}

export function featuresToDto(input: unknown): string[] {
  if (!Array.isArray(input)) return []
  return input
    .map((item) => str(rec(item)?.text))
    .filter((item): item is string => item !== null)
}

export function variantToDto(input: unknown): ProductVariantDto | null {
  const doc = rec(input)
  if (!doc || typeof doc.sku !== 'string') return null
  const rawOptions = Array.isArray(doc.optionValues)
    ? doc.optionValues
    : Array.isArray(doc.options)
      ? doc.options
      : []
  const options = rawOptions
    .map((option) => rec(option))
    .filter((option): option is Doc => option !== null)
    .map((option) => ({
      name: str(option.option) ?? str(option.name) ?? '',
      value: str(option.value) ?? '',
    }))
    .filter((option) => option.name.length > 0 || option.value.length > 0)
  const stock = num(doc.stock) ?? 0
  const reserved = num(doc.reserved) ?? 0
  const available = Math.max(0, stock - reserved)
  return {
    id: (doc.id as string | number) ?? '',
    sku: doc.sku,
    barcode: str(doc.barcode),
    options,
    price: num(doc.price),
    wholesalePrice: num(doc.wholesalePrice),
    compareAtPrice: num(doc.compareAtPrice),
    stock,
    reserved,
    available,
    inStock: available > 0,
    lowStockThreshold: num(doc.lowStockThreshold) ?? 0,
    weightGrams: num(doc.weightGrams),
    image: mediaToDto(doc.image),
    isActive: doc.isActive === undefined ? true : Boolean(doc.isActive),
  }
}

export function variantListToDto(input: unknown): ProductVariantDto[] {
  if (!Array.isArray(input)) return []
  return input
    .map((item) => variantToDto(item))
    .filter((item): item is ProductVariantDto => item !== null)
}

export function productDetailToDto(
  input: unknown,
  extra: {
    related?: ProductCardDto[]
    variants?: ProductVariantDto[]
    alternates?: Record<string, { slug: string; path: string }>
  } = {},
): ProductDetailDto | null {
  const base = productCardToDto(input)
  const doc = rec(input)
  if (!base || !doc) return null
  const datasheetDoc = rec(doc.datasheet)
  const datasheet =
    datasheetDoc && typeof datasheetDoc.url === 'string'
      ? {
          id: (datasheetDoc.id as string | number) ?? '',
          url: datasheetDoc.url,
          alt: str(datasheetDoc.alt) ?? '',
          caption: null,
          width: null,
          height: null,
          mimeType: str(datasheetDoc.mimeType),
          filename: str(datasheetDoc.filename),
          sizes: {},
        }
      : null

  return {
    ...base,
    description: doc.description ?? null,
    gallery: mediaListToDto(doc.gallery),
    specs: specsToDto(doc.specs),
    features: featuresToDto(doc.features),
    datasheet,
    related: extra.related ?? [],
    variants: extra.variants ?? variantListToDto(doc.variants),
    channels: Array.isArray(doc.channels) ? doc.channels.filter((c): c is string => typeof c === 'string') : [],
    seo: seoToDto(doc.seo),
    alternates: extra.alternates ?? {},
  }
}

export function articleCategoryRefFrom(input: unknown): ArticleCategoryRef | null {
  const doc = rec(input)
  if (!doc || typeof doc.slug !== 'string') return null
  return {
    id: (doc.id as string | number) ?? '',
    slug: doc.slug,
    name: str(doc.name) ?? doc.slug,
  }
}

export function articleCategoryToDto(input: unknown): ArticleCategoryDto | null {
  const doc = rec(input)
  const ref = articleCategoryRefFrom(doc)
  if (!doc || !ref) return null
  return {
    ...ref,
    description: str(doc.description),
    order: num(doc.order) ?? 0,
    seo: seoToDto(doc.seo),
  }
}

function tagRefsFrom(input: unknown): TagRef[] {
  if (!Array.isArray(input)) return []
  return input
    .map((item) => rec(item))
    .filter((item): item is Doc => item !== null && typeof item.slug === 'string')
    .map((item) => ({
      id: (item.id as string | number) ?? '',
      slug: item.slug as string,
      name: str(item.name) ?? (item.slug as string),
    }))
}

export function articleCardToDto(input: unknown): ArticleCardDto | null {
  const doc = rec(input)
  if (!doc || typeof doc.slug !== 'string') return null
  const authorDoc = rec(doc.author)
  return {
    id: (doc.id as string | number) ?? '',
    slug: doc.slug,
    title: str(doc.title) ?? doc.slug,
    excerpt: str(doc.excerpt) ?? '',
    cover: mediaToDto(doc.cover),
    category: articleCategoryRefFrom(doc.category),
    tags: tagRefsFrom(doc.tags),
    author: authorDoc ? { name: str(authorDoc.name) } : null,
    publishedAt: str(doc.publishedAt),
    updatedAt: str(doc.updatedAt),
  }
}

export function articleDetailToDto(
  input: unknown,
  extra: {
    related?: ArticleCardDto[]
    alternates?: Record<string, { slug: string; path: string }>
  } = {},
): ArticleDetailDto | null {
  const base = articleCardToDto(input)
  const doc = rec(input)
  if (!base || !doc) return null
  return {
    ...base,
    content: doc.content ?? null,
    related: extra.related ?? [],
    seo: seoToDto(doc.seo),
    alternates: extra.alternates ?? {},
  }
}
