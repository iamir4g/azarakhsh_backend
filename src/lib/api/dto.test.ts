import { describe, expect, it } from 'vitest'

import {
  articleCardToDto,
  brandToDto,
  categoryToDto,
  featuresToDto,
  mediaToDto,
  productCardToDto,
  productDetailToDto,
  seoToDto,
  specsToDto,
  variantToDto,
} from './dto'

describe('mediaToDto', () => {
  it('returns null for missing or url-less media', () => {
    expect(mediaToDto(null)).toBeNull()
    expect(mediaToDto({})).toBeNull()
    expect(mediaToDto({ url: '' })).toBeNull()
  })

  it('maps media with sizes and defaults', () => {
    const dto = mediaToDto({
      id: 5,
      url: 'http://localhost:3001/api/media/file/a.jpg',
      alt: 'alt',
      width: 1200,
      height: 800,
      sizes: {
        thumbnail: { url: '/t.jpg', width: 400, height: 300 },
        card: { url: '' },
      },
    })
    expect(dto).not.toBeNull()
    expect(dto?.id).toBe(5)
    expect(dto?.sizes.thumbnail).toEqual({ url: '/t.jpg', width: 400, height: 300 })
    expect(dto?.sizes.card).toBeUndefined()
    expect(dto?.sizes.og).toBeUndefined()
    expect(dto?.caption).toBeNull()
  })
})

describe('seoToDto', () => {
  it('fills defaults', () => {
    expect(seoToDto(undefined)).toEqual({
      title: null,
      description: null,
      ogImage: null,
      noIndex: false,
    })
  })
})

describe('brandToDto / categoryToDto', () => {
  it('maps brand', () => {
    const dto = brandToDto({ id: 1, slug: 'parto', name: 'پرتو', order: 2, website: 'https://x.test' })
    expect(dto).toMatchObject({ id: 1, slug: 'parto', name: 'پرتو', order: 2, website: 'https://x.test' })
    expect(dto?.logo).toBeNull()
  })

  it('uses slug when name is missing and omits empty children', () => {
    const dto = categoryToDto({ id: 2, slug: 'cable' }, { breadcrumb: [] })
    expect(dto?.name).toBe('cable')
    expect(dto).not.toHaveProperty('children')
  })
})

describe('product mappers', () => {
  it('maps product card with first gallery image', () => {
    const card = productCardToDto({
      id: 9,
      slug: 'p',
      name: 'محصول',
      shortDescription: 'خلاصه',
      gallery: [{ url: '/a.jpg', alt: 'a' }, { url: '/b.jpg', alt: 'b' }],
      brand: { id: 1, slug: 'b', name: 'برند' },
      category: { id: 2, slug: 'c', name: 'دسته' },
      updatedAt: '2026-01-01',
    })
    expect(card?.image?.url).toBe('/a.jpg')
    expect(card?.brand).toEqual({ id: 1, slug: 'b', name: 'برند' })
  })

  it('maps specs and features and drops empty values', () => {
    expect(specsToDto([{ label: 'نوع', value: 'x' }, { label: '', value: '' }, null])).toEqual([
      { label: 'نوع', value: 'x' },
    ])
    expect(featuresToDto([{ text: 'a' }, { text: '' }, { text: 'b' }])).toEqual(['a', 'b'])
  })

  it('maps product detail with datasheet and extras', () => {
    const detail = productDetailToDto(
      {
        id: 1,
        slug: 'p',
        name: 'P',
        shortDescription: 'S',
        gallery: [],
        specs: [],
        features: [],
        datasheet: { id: 3, url: '/d.pdf', filename: 'd.pdf', mimeType: 'application/pdf' },
        channels: ['site'],
      },
      { related: [], variants: [], alternates: { en: { slug: 'p', path: '/en/products/p' } } },
    )
    expect(detail?.datasheet).toMatchObject({ url: '/d.pdf', filename: 'd.pdf' })
    expect(detail?.channels).toEqual(['site'])
    expect(detail?.alternates.en?.path).toBe('/en/products/p')
  })

  it('maps variants with options, price and stock', () => {
    const variant = variantToDto({
      id: 1,
      sku: 'SKU-1',
      barcode: '123',
      optionValues: [{ option: 'power', value: '10kVA' }],
      price: 1500000,
      stock: 8,
      reserved: 3,
    })
    expect(variant).toMatchObject({
      id: 1,
      sku: 'SKU-1',
      barcode: '123',
      options: [{ name: 'power', value: '10kVA' }],
      price: 1500000,
      stock: 8,
      reserved: 3,
      available: 5,
      inStock: true,
    })
    expect(variantToDto({ id: 2 })).toBeNull()
  })
})

describe('article mappers', () => {
  it('maps article card with author and tags', () => {
    const card = articleCardToDto({
      id: 1,
      slug: 'a',
      title: 'T',
      excerpt: 'E',
      tags: [{ id: 1, slug: 't', name: 'تگ' }],
      author: { id: 1, name: 'نویسنده' },
      category: { id: 2, slug: 'news', name: 'اخبار' },
      publishedAt: '2026-01-01T00:00:00.000Z',
    })
    expect(card?.author).toEqual({ name: 'نویسنده' })
    expect(card?.tags).toHaveLength(1)
    expect(card?.category?.slug).toBe('news')
  })
})
