import 'dotenv/config'

import fs from 'node:fs'
import path from 'node:path'
import { getPayload } from 'payload'

import config from '../src/payload.config'
import { LOCALES, type Locale } from '../src/lib/constants'

const payload = await getPayload({ config })

const siteRepo = process.env.SITE_REPO_PATH
  ? path.resolve(process.env.SITE_REPO_PATH)
  : path.resolve(process.cwd(), '../site_azarakhsh')

const localesDir = path.join(siteRepo, 'src/i18n/locales')
const publicDir = path.join(siteRepo, 'public')

type LocaleJson = Record<string, any>

const localeJson: Record<Locale, LocaleJson> = Object.fromEntries(
  LOCALES.map((locale) => [
    locale,
    JSON.parse(fs.readFileSync(path.join(localesDir, `${locale}.json`), 'utf8')),
  ]),
) as Record<Locale, LocaleJson>

function richText(text: string, locale: Locale) {
  const direction = locale === 'en' ? 'ltr' : 'rtl'
  const paragraphs = text
    .split(/\n+/)
    .map((part) => part.trim())
    .filter(Boolean)
  const children = (paragraphs.length > 0 ? paragraphs : ['']).map((paragraph) => ({
    type: 'paragraph',
    version: 1,
    format: '',
    indent: 0,
    direction,
    textFormat: 0,
    children: paragraph
      ? [
          {
            type: 'text',
            version: 1,
            text: paragraph,
            format: 0,
            style: '',
            mode: 'normal',
            detail: 0,
          },
        ]
      : [],
  }))
  return {
    root: { type: 'root', version: 1, format: '', indent: 0, direction, children },
  }
}

async function uploadMedia(
  relativePath: string,
  alt: Record<Locale, string>,
): Promise<string | number | null> {
  const filePath = path.join(publicDir, relativePath)
  if (!fs.existsSync(filePath)) {
    payload.logger.warn(`Media file not found: ${filePath}`)
    return null
  }
  const filename = path.basename(filePath)
  const existing = await payload.find({
    collection: 'media',
    where: { filename: { equals: filename } },
    limit: 1,
    overrideAccess: true,
  })
  if (existing.docs[0]) return existing.docs[0].id

  try {
    const created = await payload.create({
      collection: 'media',
      locale: 'fa',
      data: { alt: alt.fa },
      filePath,
      overrideAccess: true,
    })
    for (const locale of LOCALES) {
      if (locale === 'fa') continue
      await payload.update({
        collection: 'media',
        id: created.id,
        locale,
        data: { alt: alt[locale] ?? alt.fa },
        overrideAccess: true,
      })
    }
    return created.id
  } catch (error) {
    payload.logger.error({ err: error, filePath }, 'Media upload failed')
    return null
  }
}

async function findExisting(collection: string, slug: string): Promise<string | number | null> {
  const res = await payload.find({
    collection: collection as never,
    locale: 'fa',
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 0,
    draft: true,
    overrideAccess: true,
  })
  const doc = res.docs[0] as Record<string, unknown> | undefined
  return doc?.id ? (doc.id as string | number) : null
}

type WorkflowCollection =
  | 'brands'
  | 'categories'
  | 'products'
  | 'articles'
  | 'article-categories'

async function createLocalizedDraft(
  collection: WorkflowCollection,
  localized: Record<Locale, Record<string, unknown>>,
  publish = true,
): Promise<string | number> {
  const faSlug = localized.fa.slug as string
  const existingId = await findExisting(collection, faSlug)
  if (existingId) {
    payload.logger.info(`${collection}: ${faSlug} already exists, skipping`)
    return existingId
  }

  const created = await payload.create({
    collection: collection as never,
    locale: 'fa',
    draft: true,
    data: { ...localized.fa, _status: 'draft' } as never,
    overrideAccess: true,
  })
  const id = (created as { id: string | number }).id

  // Arrays with localized subfields share row IDs across locales, so carry
  // the IDs returned by create into every locale update.
  const arrayRowIds: Record<string, string[]> = {}
  for (const [key, value] of Object.entries(created as Record<string, unknown>)) {
    if (
      Array.isArray(value) &&
      value.some((item) => item && typeof item === 'object' && 'id' in (item as object))
    ) {
      arrayRowIds[key] = value.map((item) =>
        String((item as { id?: string } | null)?.id ?? ''),
      )
    }
  }

  for (const locale of LOCALES) {
    if (locale === 'fa') continue
    const data: Record<string, unknown> = { ...localized[locale], _status: 'draft' }
    for (const [key, ids] of Object.entries(arrayRowIds)) {
      const value = data[key]
      if (!Array.isArray(value) || ids.length === 0) continue
      data[key] = value.map((item, index) =>
        item && typeof item === 'object'
          ? { ...(item as Record<string, unknown>), id: ids[index] ?? ids[0] }
          : item,
      )
    }
    await payload.update({
      collection: collection as never,
      id,
      locale,
      draft: true,
      data: data as never,
      overrideAccess: true,
    })
  }

  if (publish) {
    await payload.update({
      collection: collection as never,
      id,
      locale: 'fa',
      draft: false,
      data: { _status: 'published' } as never,
      overrideAccess: true,
    })
  }
  return id
}

async function createSimpleLocalized(
  collection: 'tags',
  localized: Record<Locale, Record<string, unknown>>,
): Promise<string | number> {
  const faSlug = localized.fa.slug as string
  const existingId = await findExisting(collection, faSlug)
  if (existingId) return existingId

  const created = await payload.create({
    collection,
    locale: 'fa',
    data: localized.fa as never,
    overrideAccess: true,
  })
  for (const locale of LOCALES) {
    if (locale === 'fa') continue
    await payload.update({
      collection,
      id: created.id,
      locale,
      data: localized[locale] as never,
      overrideAccess: true,
    })
  }
  return created.id
}

function perLocale<T>(fn: (locale: Locale) => T): Record<Locale, T> {
  return Object.fromEntries(LOCALES.map((locale) => [locale, fn(locale)])) as Record<Locale, T>
}

async function seedAdmin() {
  const existing = await payload.find({ collection: 'users', limit: 1, overrideAccess: true })
  if (existing.totalDocs > 0) {
    payload.logger.info('Users already exist, skipping admin seed')
    return
  }
  const password = process.env.SEED_ADMIN_PASSWORD || 'Admin@12345'
  await payload.create({
    collection: 'users',
    data: {
      name: 'مدیر ارشد',
      email: process.env.SEED_ADMIN_EMAIL || 'admin@anbsgroup.com',
      password,
      role: 'super-admin',
      active: true,
    },
    overrideAccess: true,
  })
  payload.logger.info(`Admin created: ${process.env.SEED_ADMIN_EMAIL || 'admin@anbsgroup.com'} / ${password}`)
}

async function seedSettings() {
  const phones = [
    { label: 'تلفن', number: '02133904008' },
    { label: 'موبایل', number: '09123858207' },
  ]
  const addresses: Record<Locale, string> = {
    fa: 'تهران، خیابان حسن‌آباد، بعد از میدان حسن‌آباد، پاساژ فجر، پلاک ۹۵',
    en: 'No. 95, Fajr Passage, Hassan Abad St., Tehran, Iran',
    ar: 'طهران، شارع حسن أباد، مجمع فجر، رقم 95، إيران',
    af: 'تهران، سرک حسن‌آباد، پاساژ فجر، شماره ۹۵',
  }
  const names: Record<Locale, string> = {
    fa: localeJson.fa.meta?.siteName || 'آذرخش نیروی بنیان صنعت',
    en: localeJson.en.meta?.siteName || 'Azarakhsh Nirooy Bonyan Sanat',
    ar: localeJson.ar.meta?.siteName || 'آذرخش نیروی بنیان صنعت',
    af: localeJson.af.meta?.siteName || 'آذرخش نیروی بنیان صنعت',
  }

  for (const locale of LOCALES) {
    await payload.updateGlobal({
      slug: 'site-settings',
      locale,
      data: {
        companyName: names[locale],
        tagline: localeJson[locale].footer?.tagline || '',
        description: localeJson[locale].company?.shortDescription || '',
        address: addresses[locale],
        phones,
        emails: [{ label: 'ایمیل', address: 'info@anbsgroup.com' }],
        socials: [],
        geo: { lat: 35.6718, lng: 51.3748, country: 'IR', region: 'تهران', city: 'تهران' },
        areaServed: [
          { code: 'IR', name: 'ایران' },
          { code: 'AF', name: 'افغانستان' },
          { code: 'SA', name: 'عربستان سعودی' },
          { code: 'AE', name: 'امارات متحده عربی' },
        ],
        storeUrl: process.env.SHOP_URL || 'https://shop.anbsgroup.com',
        storeCtaLabel: locale === 'fa' ? 'ورود به فروشگاه' : locale === 'ar' ? 'دخول المتجر' : locale === 'af' ? 'ورود به فروشگاه' : 'Visit the store',
        defaultSeo: {
          title: names[locale],
          description: localeJson[locale].home?.heroDescription || localeJson[locale].company?.shortDescription || '',
        },
      } as never,
      overrideAccess: true,
    })
  }
  payload.logger.info('Site settings seeded')
}

async function seedCatalog() {
  // ---- Brands ----
  const brandFiles: Record<string, string> = {
    'parto-electric': '/images/brands/PARTO_ELECTRIC.jpg',
    'gahar-alborz': '/images/brands/GAHAR_ALBORZ.jpg',
    'negin-pasargad': '/images/brands/NEGINPROJE_PASARGAD.jpg',
    'dena-electric': '/images/brands/DENA_ELECTRIC_IRANIAN.jpg',
  }
  const brandIds: Record<string, string | number> = {}
  let order = 0
  for (const [slug, file] of Object.entries(brandFiles)) {
    order += 1
    const logo = await uploadMedia(
      file,
      perLocale((locale) => localeJson[locale].brands?.[slug] || slug),
    )
    const id = await createLocalizedDraft(
      'brands',
      perLocale((locale) => ({
        name: localeJson[locale].brands?.[slug] || slug,
        slug,
        logo,
        description: richText(
          localeJson[locale].brands?.[slug]
            ? `${localeJson[locale].brands[slug]} — ${localeJson[locale].company?.shortDescription || ''}`
            : slug,
          locale,
        ),
        order,
        channels: ['site'],
      })),
    )
    brandIds[slug] = id
  }

  // ---- Categories (roots) ----
  const categoryFiles: Record<string, string> = {
    transformer: '/images/categories/transformator.png',
    cable: '/images/categories/cable.png',
    protection: '/images/categories/transformator_accesory.png',
    'switch-socket': '/images/categories/swtich_wall.png',
    lighting: '/images/categories/lamp.png',
    panel: '/images/categories/power_cabin.png',
  }
  const categoryIds: Record<string, string | number> = {}
  order = 0
  for (const [slug, file] of Object.entries(categoryFiles)) {
    order += 1
    const image = await uploadMedia(
      file,
      perLocale((locale) => localeJson[locale].categories?.[slug]?.title || slug),
    )
    const id = await createLocalizedDraft(
      'categories',
      perLocale((locale) => ({
        name: localeJson[locale].categories?.[slug]?.title || slug,
        slug,
        description: richText(localeJson[locale].categories?.[slug]?.description || slug, locale),
        image,
        order,
        channels: ['site'],
      })),
    )
    categoryIds[slug] = id
  }

  // ---- Subcategory example ----
  const subNames: Record<Locale, string> = {
    fa: 'کابل قدرت',
    en: 'Power Cable',
    ar: 'كابلات الطاقة',
    af: 'برق کابل',
  }
  const subDescriptions: Record<Locale, string> = {
    fa: 'کابل‌های قدرت فشار ضعیف و متوسط برای شبکه‌های توزیع',
    en: 'Low and medium voltage power cables for distribution networks',
    ar: 'كابلات الطاقة ذات الجهد المنخفض والمتوسط لشبكات التوزيع',
    af: 'د توزیع شبکو لپاره د ټیټ او منځني ولتاژ برقي کابلونه',
  }
  const subId = await createLocalizedDraft(
    'categories',
    perLocale((locale) => ({
      name: subNames[locale],
      slug: 'power-cable',
      parent: categoryIds.cable,
      description: richText(subDescriptions[locale], locale),
      order: 1,
      channels: ['site'],
    })),
  )
  categoryIds['power-cable'] = subId

  // ---- Products ----
  const productDefs: Array<{
    slug: string
    category: string
    image: string
    brand?: string
    order: number
  }> = [
    { slug: 'distribution-transformer-sample', category: 'transformer', image: '/images/products/transformer.svg', brand: 'parto-electric', order: 1 },
    { slug: 'power-cable-sample', category: 'power-cable', image: '/images/products/cable.svg', brand: 'gahar-alborz', order: 2 },
    { slug: 'mcb-sample', category: 'protection', image: '/images/products/mcb.svg', brand: 'dena-electric', order: 3 },
    { slug: 'wall-socket-sample', category: 'switch-socket', image: '/images/products/socket.svg', brand: 'negin-pasargad', order: 4 },
    { slug: 'led-lamp-sample', category: 'lighting', image: '/images/products/led.svg', order: 5 },
    { slug: 'electrical-panel-sample', category: 'panel', image: '/images/products/panel.svg', order: 6 },
    { slug: 'contactor-sample', category: 'protection', image: '/images/products/contactor.svg', brand: 'dena-electric', order: 7 },
    { slug: 'surge-protector-sample', category: 'protection', image: '/images/products/surge.svg', brand: 'dena-electric', order: 8 },
  ]

  const productIds: Record<string, string | number> = {}
  for (const def of productDefs) {
    const mediaId = await uploadMedia(
      def.image,
      perLocale((locale) => localeJson[locale].catalog?.[def.slug]?.title || def.slug),
    )
    const id = await createLocalizedDraft(
      'products',
      perLocale((locale) => {
        const cat = localeJson[locale].catalog?.[def.slug]
        const specs = Array.isArray(cat?.specifications)
          ? cat.specifications.map((spec: { label: string; value: string }) => ({
              label: spec.label,
              value: spec.value,
            }))
          : []
        const base: Record<string, unknown> = {
          name: cat?.title || def.slug,
          slug: def.slug,
          shortDescription: cat?.summary || cat?.title || def.slug,
          description: richText(cat?.description || cat?.summary || cat?.title || def.slug, locale),
          category: categoryIds[def.category],
          brand: def.brand ? brandIds[def.brand] : undefined,
          gallery: mediaId ? [mediaId] : [],
          specs,
          features: [],
          channels: ['site'],
        }
        return base
      }),
    )
    productIds[def.slug] = id
  }

  // ---- Variant / price / inventory sample (shop-ready) ----
  const variantProductId = productIds['distribution-transformer-sample']
  const variantSlug = 'TR-DIST-001'
  const existingVariant = await payload.find({
    collection: 'product-variants',
    where: { sku: { equals: variantSlug } },
    limit: 1,
    overrideAccess: true,
  })
  if (existingVariant.docs.length === 0 && variantProductId) {
    const variant = await payload.create({
      collection: 'product-variants',
      locale: 'fa',
      data: {
        product: variantProductId as never,
        sku: variantSlug,
        title: 'ترانسفورماتور توزیع ۱۰۰۰ کیلوولت‌آمپر',
        options: [
          { name: 'توان', value: '1000 kVA' },
          { name: 'ولتاژ', value: '20/0.4 kV' },
        ],
        status: 'active',
      },
      overrideAccess: true,
    })
    for (const locale of LOCALES) {
      if (locale === 'fa') continue
      const title =
        locale === 'en'
          ? 'Distribution transformer 1000 kVA'
          : locale === 'ar'
            ? 'محول توزيع 1000 كيلوفولت أمبير'
            : 'د ۱۰۰۰ کیلوولټ امپیر توزیع ټرانسفارمر'
      await payload.update({
        collection: 'product-variants',
        id: variant.id,
        locale,
        data: { title },
        overrideAccess: true,
      })
    }
    await payload.create({
      collection: 'prices',
      data: { variant: variant.id, currency: 'IRR', channel: 'shop', amount: 1500000000, taxIncluded: false, active: true },
      overrideAccess: true,
    })
    await payload.create({
      collection: 'prices',
      data: { variant: variant.id, currency: 'AFN', channel: 'shop', amount: 2200000, taxIncluded: false, active: true },
      overrideAccess: true,
    })
    await payload.create({
      collection: 'inventory-items',
      data: { variant: variant.id, location: 'main', quantity: 10, reserved: 0, trackStock: true, allowBackorder: false },
      overrideAccess: true,
    })
  }

  payload.logger.info('Catalog seeded')
}

async function seedArticles() {
  const categoryId = await createLocalizedDraft('article-categories', perLocale((locale) => ({
    name:
      locale === 'fa'
        ? 'اخبار و راهنما'
        : locale === 'en'
          ? 'News & Guides'
          : locale === 'ar'
            ? 'أخبار وأدلة'
            : 'خبرونه او لارښوونې',
    slug: 'news',
    description:
      locale === 'fa'
        ? 'تازه‌ترین اخبار صنعت برق و راهنمای انتخاب تجهیزات'
        : locale === 'en'
          ? 'Latest electrical industry news and equipment selection guides'
          : locale === 'ar'
            ? 'أحدث أخبار صناعة الكهرباء وأدلة اختيار المعدات'
            : 'د برق صنعت تازه خبرونه او د تجهیزاتو د غوراوي لارښوونې',
    order: 1,
  })))

  const tagId = await createSimpleLocalized(
    'tags',
    perLocale((locale) => ({
      name:
        locale === 'fa'
          ? 'ترانسفورماتور'
          : locale === 'en'
            ? 'Transformer'
            : locale === 'ar'
              ? 'المحولات'
              : 'ټرانسفارمر',
      slug: 'transformer',
    })),
  )

  const titles: Record<Locale, string> = {
    fa: 'راهنمای انتخاب ترانسفورماتور توزیع',
    en: 'Guide to Choosing a Distribution Transformer',
    ar: 'دليل اختيار محول التوزيع',
    af: 'د توزیع ټرانسفارمر د غوراوي لارښود',
  }
  const excerpts: Record<Locale, string> = {
    fa: 'نکات کلیدی برای انتخاب ظرفیت، نوع و استاندارد ترانسفورماتور توزیع در پروژه‌های صنعتی.',
    en: 'Key considerations for selecting capacity, type and standards of distribution transformers in industrial projects.',
    ar: 'نصائح أساسية لاختيار السعة والنوع والمعايير لمحول التوزيع في المشاريع الصناعية.',
    af: 'په صنعتي پروژو کې د توزیع ټرانسفارمر د ظرفیت، ډول او معیارونو د غوراوي مهم ټکي.',
  }
  const bodies: Record<Locale, string> = {
    fa: 'انتخاب ترانسفورماتور توزیع مناسب نیازمند بررسی بار مصرفی، شرایط شبکه، سطح ولتاژ و استانداردهای مرتبط است.\nدر این راهنما به مهم‌ترین معیارهای فنی و اقتصادی انتخاب ترانسفورماتور می‌پردازیم.',
    en: 'Choosing the right distribution transformer requires evaluating load demand, grid conditions, voltage levels and relevant standards.\nThis guide covers the most important technical and economic criteria.',
    ar: 'يتطلب اختيار محول التوزيع المناسب دراسة الحمل الكهربائي وظروف الشبكة ومستويات الجهد والمعايير ذات الصلة.\nيتناول هذا الدليل أهم المعايير الفنية والاقتصادية.',
    af: 'د توزیع د مناسب ټرانسفارمر غوراوي لپاره د بار، د شبکې شرایطو، د ولتاژ کچې او اړوندو معیارونو څیړنه اړینه ده.\nپه دې لارښود کې مهم تخنیکي او اقتصادي معیارونه تشریح شوي.',
  }

  await createLocalizedDraft(
    'articles',
    perLocale((locale) => ({
      title: titles[locale],
      slug: 'distribution-transformer-selection-guide',
      excerpt: excerpts[locale],
      content: richText(bodies[locale], locale),
      category: categoryId,
      tags: [tagId],
      channels: ['site'],
    })),
  )
  payload.logger.info('Articles seeded')
}

await seedAdmin()
await seedSettings()
await seedCatalog()
await seedArticles()

payload.logger.info('Seed completed')
process.exit(0)
