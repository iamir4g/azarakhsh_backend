import 'dotenv/config'

import fs from 'node:fs'
import os from 'node:os'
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

/** Upload a media file from an absolute path with the given basename. */
async function uploadMediaFromFile(
  absPath: string,
  filename: string,
  alt: Record<Locale, string>,
): Promise<string | number | null> {
  if (!fs.existsSync(absPath)) {
    payload.logger.warn(`Media file not found: ${absPath}`)
    return null
  }
  const existing = await payload.find({
    collection: 'media',
    where: { filename: { equals: filename } },
    limit: 1,
    overrideAccess: true,
  })
  if (existing.docs[0]) return existing.docs[0].id

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'seed-media-'))
  const tmpPath = path.join(tmpDir, filename)
  try {
    fs.copyFileSync(absPath, tmpPath)
    const created = await payload.create({
      collection: 'media',
      locale: 'fa',
      data: { alt: alt.fa },
      filePath: tmpPath,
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
    payload.logger.error({ err: error, absPath }, 'Media upload failed')
    return null
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true })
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
    // Payload 3.97 + Postgres bug: publishing (draft:false) with any locale
    // other than 'af' writes the requested locale's data into the 'af' column,
    // corrupting the Dari translations. Publishing with locale 'af' stores all
    // locales correctly. Do not change this to another locale.
    await payload.update({
      collection: collection as never,
      id,
      locale: 'af',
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

type CategoryText = Partial<Record<Locale, string>>

interface CategoryNodeSeed {
  slug: string
  name: CategoryText
  seo?: CategoryText
  children?: CategoryNodeSeed[]
}

// ساختار دسته‌بندی — مرجع: docs/azarakhsh-categories.md (۱۱ دسته اصلی)
const CATEGORY_TREE: CategoryNodeSeed[] = [
  {
    slug: 'transformers',
    name: {
      fa: 'ترانسفورماتور و لوازم جانبی',
      en: 'Transformers & Accessories',
      ar: 'المحولات وملحقاتها',
      af: 'ترانسفورمر و لوازم جانبی',
    },
    seo: {
      fa: 'تأمین انواع ترانسفورماتور توزیع، قدرت، خشک و روغنی همراه با تپ‌چنجر، بوشینگ و لوازم جانبی اصل.',
      en: 'Supply of distribution, power, dry and oil transformers with tap changers, bushings and genuine accessories.',
      ar: 'توريد محولات التوزيع والقدرة والجافة والزيتية مع مفاتيح التغيير والعوازل والملحقات الأصلية.',
      af: 'تأمین انواع ترانسفورمر توزیع، قدرت، خشک و روغنی همراه با تپ‌چنجر و بوشینگ.',
    },
    children: [
      {
        slug: 'oil-distribution-transformer',
        name: {
          fa: 'ترانسفورماتور توزیع روغنی',
          en: 'Oil-Immersed Distribution Transformer',
          ar: 'محول توزيع زيتي',
          af: 'د تېل ډوب توزیع ټرانسفارمر',
        },
      },
      {
        slug: 'cast-resin-transformer',
        name: {
          fa: 'ترانسفورماتور خشک (کست‌رزین)',
          en: 'Dry-Type (Cast-Resin) Transformer',
          ar: 'محول جاف (راتنج مصبوب)',
          af: 'وچ ډوله (کاسټ رزین) ټرانسفارمر',
        },
      },
      {
        slug: 'power-transformer',
        name: { fa: 'ترانسفورماتور قدرت', en: 'Power Transformer', ar: 'محول القدرة', af: 'د قدرت ټرانسفارمر' },
      },
      {
        slug: 'ct-pt-instrument-transformer',
        name: {
          fa: 'ترانس جریان و ولتاژ (CT/PT)',
          en: 'Current & Voltage Transformer (CT/PT)',
          ar: 'محول التيار والجهد (CT/PT)',
          af: 'د جریان او ولتاژ ټرانسفارمر (CT/PT)',
        },
      },
      {
        slug: 'tap-changer-accessories',
        name: {
          fa: 'تپ‌چنجر و لوازم جانبی',
          en: 'Tap Changer & Accessories',
          ar: 'مفتاح تغيير الجهد والملحقات',
          af: 'تپ چنجر او لوازم جانبی',
        },
      },
      {
        slug: 'transformer-oil-bushing',
        name: {
          fa: 'روغن ترانس و بوشینگ',
          en: 'Transformer Oil & Bushings',
          ar: 'زيت المحولات والعوازل',
          af: 'د ټرانسفارمر تېل او بوشینګونه',
        },
      },
    ],
  },
  {
    slug: 'cables-wires',
    name: { fa: 'کابل و سیم', en: 'Cables & Wires', ar: 'الكابلات والأسلاك', af: 'کابل و سیم' },
    seo: {
      fa: 'خرید کابل قدرت فشار ضعیف و متوسط XLPE، کابل کنترل، افشان، نسوز و متعلقات کابل با کیفیت استاندارد.',
      en: 'LV and MV XLPE power cables, control cables, flexible and fire-resistant wires plus cable accessories.',
      ar: 'كابلات القدرة للجهد المنخفض والمتوسط XLPE وكابلات التحكم والمرنة والمقاومة للحريق وملحقاتها.',
      af: 'کابل قدرت فشار ضعیف و متوسط XLPE، کابل کنترل، افشان و نسوز با لوازم کابل.',
    },
    children: [
      { slug: 'lv-power-cable', name: { fa: 'کابل قدرت فشار ضعیف', en: 'LV Power Cable', ar: 'كابل قدرة الجهد المنخفض', af: 'د فشار ضعیف قدرت کابل' } },
      { slug: 'mv-xlpe-cable', name: { fa: 'کابل قدرت فشار متوسط (XLPE)', en: 'MV Power Cable (XLPE)', ar: 'كابل قدرة الجهد المتوسط (XLPE)', af: 'د فشار متوسط قدرت کابل (XLPE)' } },
      { slug: 'control-instrumentation-cable', name: { fa: 'کابل کنترل و ابزار دقیق', en: 'Control & Instrumentation Cable', ar: 'كابل التحكم والقياس', af: 'د کنټرول او ابزار دقیق کابل' } },
      { slug: 'flexible-building-wire', name: { fa: 'کابل افشان و ساختمانی', en: 'Flexible & Building Wire', ar: 'أسلاك مرنة وإنشائية', af: 'افشان او ساختماني کابل' } },
      { slug: 'fire-resistant-cable', name: { fa: 'کابل نسوز و مقاوم', en: 'Fire-Resistant Cable', ar: 'كابل مقاوم للحريق', af: 'نسوز او مقاوم کابل' } },
      { slug: 'underground-marine-cable', name: { fa: 'کابل زیرزمینی و دریایی', en: 'Underground & Marine Cable', ar: 'كابل أرضي وبحري', af: 'ځمکې لاندې او سمندري کابل' } },
      { slug: 'cable-accessories', name: { fa: 'متعلقات کابل (سرکابل، مفصل، گلند)', en: 'Cable Accessories (Termination, Joint, Gland)', ar: 'ملحقات الكابلات (أطراف، وصلات، جلبة)', af: 'د کابل لوازم (سرکابل، مفصل، ګلنډ)' } },
    ],
  },
  {
    slug: 'switchgear-panels',
    name: {
      fa: 'تابلو برق و سوییچ‌گیر',
      en: 'Switchgear & Panels',
      ar: 'لوحات التوزيع ومفاتيح الجهد',
      af: 'تابلو برق و سوییچ‌گیر',
    },
    seo: {
      fa: 'طراحی و تأمین تابلو برق فشار ضعیف و متوسط، تابلو کنترل PLC، بانک خازنی و کلیدهای قدرت VCB/SF6.',
      en: 'LV and MV panels, PLC control panels, capacitor banks and VCB/SF6 power circuit breakers.',
      ar: 'لوحات الجهد المنخفض والمتوسط ولوحات التحكم PLC وبنوك المكثفات وقواطع القدرة VCB/SF6.',
      af: 'تابلو برق فشار ضعیف و متوسط، تابلو کنترل PLC، بانک خازنی و کلید قدرت VCB/SF6.',
    },
    children: [
      { slug: 'lv-panel', name: { fa: 'تابلو فشار ضعیف', en: 'LV Panel', ar: 'لوحة الجهد المنخفض', af: 'د فشار ضعیف تابلو' } },
      { slug: 'mv-switchgear', name: { fa: 'تابلو فشار متوسط (MV Switchgear)', en: 'MV Switchgear', ar: 'لوحة الجهد المتوسط (MV Switchgear)', af: 'د فشار متوسط تابلو (MV Switchgear)' } },
      { slug: 'control-plc-panel', name: { fa: 'تابلو کنترل و PLC', en: 'Control & PLC Panel', ar: 'لوحة التحكم و PLC', af: 'د کنټرول او PLC تابلو' } },
      { slug: 'capacitor-bank-panel', name: { fa: 'تابلو بانک خازنی', en: 'Capacitor Bank Panel', ar: 'لوحة بنك المكثفات', af: 'د بانک خازنی تابلو' } },
      { slug: 'lighting-distribution-panel', name: { fa: 'تابلو روشنایی و توزیع', en: 'Lighting & Distribution Panel', ar: 'لوحة الإضاءة والتوزيع', af: 'د روښنايي او توزیع تابلو' } },
      { slug: 'power-circuit-breaker', name: { fa: 'کلیدهای قدرت (VCB/SF6)', en: 'Power Circuit Breakers (VCB/SF6)', ar: 'قواطع القدرة (VCB/SF6)', af: 'د قدرت کلیدونه (VCB/SF6)' } },
      { slug: 'disconnector-switch', name: { fa: 'سکسیونر و دیژنکتور', en: 'Disconnector & Circuit Breaker', ar: 'الفاصل والقاطع', af: 'سکسیونر او ډیژنکتور' } },
    ],
  },
  {
    slug: 'lv-protection',
    name: {
      fa: 'کلید و حفاظت فشار ضعیف',
      en: 'LV Protection & Circuit Breakers',
      ar: 'قواطع وحماية الجهد المنخفض',
      af: 'کلید و حفاظت فشار ضعیف',
    },
    seo: {
      fa: 'انواع کلید مینیاتوری MCB، محافظ جان RCCB/RCBO، کلید اتوماتیک MCCB/ACB، فیوز، رله حفاظتی و کنتاکتور.',
      en: 'MCB, RCCB/RCBO, MCCB/ACB breakers, fuses, protection relays and contactors for LV protection.',
      ar: 'قواطع MCB وRCCB/RCBO وMCCB/ACB والفواصم ومرحلات الحماية والكونتاكتورات لحماية الجهد المنخفض.',
      af: 'انواع کلید مینیاتوری MCB، محافظ جان، کلید اتوماتیک، فیوز، رله حفاظتی و کنتاکتور.',
    },
    children: [
      { slug: 'mcb', name: { fa: 'کلید مینیاتوری (MCB)', en: 'Miniature Circuit Breaker (MCB)', ar: 'قاطع مصغر (MCB)', af: 'مینیاتوري کلید (MCB)' } },
      { slug: 'rccb-rcbo', name: { fa: 'کلید محافظ جان (RCCB/RCBO)', en: 'Residual Current Device (RCCB/RCBO)', ar: 'قاطع التيار المتبقي (RCCB/RCBO)', af: 'ژوند محافظ کليد (RCCB/RCBO)' } },
      { slug: 'mccb-acb', name: { fa: 'کلید اتوماتیک (MCCB/ACB)', en: 'Molded Case & Air Circuit Breaker (MCCB/ACB)', ar: 'القاطع الآلي (MCCB/ACB)', af: 'اتوماتیک کلید (MCCB/ACB)' } },
      { slug: 'fuse-fuse-holder', name: { fa: 'فیوز و پایه فیوز', en: 'Fuse & Fuse Holder', ar: 'الفاصمة وحاملها', af: 'فیوز او د فیوز پایه' } },
      { slug: 'protection-relay', name: { fa: 'رله حفاظتی و کنترل', en: 'Protection & Control Relay', ar: 'مرحل الحماية والتحكم', af: 'حفاظتي او کنټرول رله' } },
      { slug: 'contactor-bimetal', name: { fa: 'کنتاکتور و بی‌متال', en: 'Contactor & Bimetal Relay', ar: 'الكونتاكتور والمرحل الحيوي', af: 'کنټاکتور او بایمیټال' } },
    ],
  },
  {
    slug: 'measurement-control',
    name: {
      fa: 'تجهیزات اندازه‌گیری و کنترل',
      en: 'Measurement & Control',
      ar: 'أجهزة القياس والتحكم',
      af: 'تجهیزات اندازه‌گیری و کنترل',
    },
    seo: {
      fa: 'مولتی‌متر، آمپرمتر و ولت‌متر پنلی، ترانسدیوسر، سنسور، ترموستات و تجهیزات ابزار دقیق صنعتی.',
      en: 'Multimeters, panel meters, transducers, sensors, thermostats and industrial instrumentation.',
      ar: 'أجهزة القياس المتعددة ومقاييس اللوحات والمحوّلات وأجهزة الاستشعار والثرموستات وأجهزة القياس الصناعية.',
      af: 'مولتی‌متر، آمپرمتر و ولت‌متر پنلی، ترانسدیوسر، سنسور و تجهیزات ابزار دقیق صنعتی.',
    },
    children: [
      { slug: 'multimeter-tester', name: { fa: 'مولتی‌متر و تستر', en: 'Multimeter & Tester', ar: 'متعدد القياس والمختبر', af: 'مولټي مټر او ټسټر' } },
      { slug: 'panel-meter', name: { fa: 'آمپرمتر و ولت‌متر پنلی', en: 'Panel Ammeter & Voltmeter', ar: 'أمبيرمتر وفولتمتر اللوحة', af: 'پنلي امپیر مټر او ولټ مټر' } },
      { slug: 'transducer', name: { fa: 'ترانسدیوسر', en: 'Transducer', ar: 'محول الإشارة', af: 'ټرانسډیوسر' } },
      { slug: 'sensor-thermostat', name: { fa: 'سنسور و ترموستات', en: 'Sensor & Thermostat', ar: 'مستشعر وثرموستات', af: 'سېنسر او ترموسټټ' } },
      { slug: 'industrial-instrumentation', name: { fa: 'تجهیزات ابزار دقیق صنعتی', en: 'Industrial Instrumentation', ar: 'أجهزة القياس الصناعية', af: 'صنعتي دقیق ابزار تجهیزات' } },
    ],
  },
  {
    slug: 'motors-generators-drives',
    name: {
      fa: 'موتور، ژنراتور و درایو',
      en: 'Motors, Generators & Drives',
      ar: 'المحركات والمولدات ومغيرات السرعة',
      af: 'موتور، جنراتور و درایو',
    },
    seo: {
      fa: 'الکتروموتور فشار ضعیف و متوسط، دیزل‌ژنراتور، اینورتر VFD و سافت‌استارتر با گارانتی معتبر.',
      en: 'LV and MV electric motors, diesel generators, VFD inverters and soft starters with valid warranty.',
      ar: 'محركات كهربائية للجهد المنخفض والمتوسط ومولدات ديزل وعاكسات VFD ومشغلات ناعمة.',
      af: 'الکتروموتور فشار ضعیف و متوسط، دیزل‌جنراتور، اینورتر VFD و سافت‌استارتر.',
    },
    children: [
      { slug: 'lv-electric-motor', name: { fa: 'الکتروموتور فشار ضعیف', en: 'LV Electric Motor', ar: 'محرك كهربائي للجهد المنخفض', af: 'د فشار ضعیف بریښنایي مټور' } },
      { slug: 'mv-electric-motor', name: { fa: 'الکتروموتور فشار متوسط', en: 'MV Electric Motor', ar: 'محرك كهربائي للجهد المتوسط', af: 'د فشار متوسط بریښنایي مټور' } },
      { slug: 'generator-diesel-generator', name: { fa: 'ژنراتور و دیزل‌ژنراتور', en: 'Generator & Diesel Generator', ar: 'المولد ومولد الديزل', af: 'جنراتور او ډیزل جنراتور' } },
      { slug: 'vfd-soft-starter', name: { fa: 'اینورتر (VFD) و سافت‌استارتر', en: 'Inverter (VFD) & Soft Starter', ar: 'العاكس (VFD) والمشغل الناعم', af: 'انورټر (VFD) او سافټ سټارټر' } },
    ],
  },
  {
    slug: 'power-backup-energy',
    name: {
      fa: 'انرژی و پشتیبان',
      en: 'Power Backup & Energy',
      ar: 'الطاقة وأنظمة الاحتياط',
      af: 'انرژی و پشتیبان',
    },
    seo: {
      fa: 'UPS و باتری، بانک خازنی و اصلاح ضریب قدرت، شارژر باتری و سیستم‌های خورشیدی تجدیدپذیر.',
      en: 'UPS and batteries, capacitor banks and power factor correction, battery chargers and solar systems.',
      ar: 'أنظمة UPS والبطاريات وبنوك المكثفات وتصحيح معامل القدرة وشواحن البطاريات والأنظمة الشمسية.',
      af: 'UPS و باتری، بانک خازنی و اصلاح ضریب قدرت، شارژر باتری و سیستم‌های خورشیدی.',
    },
    children: [
      { slug: 'ups-battery', name: { fa: 'UPS و باتری', en: 'UPS & Battery', ar: 'UPS والبطارية', af: 'UPS او بېټري' } },
      { slug: 'capacitor-bank-pfc', name: { fa: 'بانک خازنی و اصلاح ضریب قدرت', en: 'Capacitor Bank & Power Factor Correction', ar: 'بنك المكثفات وتصحيح معامل القدرة', af: 'بانک خازنی او د قدرت فاکټور سمون' } },
      { slug: 'battery-charger', name: { fa: 'شارژر باتری', en: 'Battery Charger', ar: 'شاحن البطارية', af: 'بېټري چارجر' } },
      { slug: 'solar-renewable', name: { fa: 'سیستم‌های خورشیدی و تجدیدپذیر', en: 'Solar & Renewable Systems', ar: 'الأنظمة الشمسية والمتجددة', af: 'لمریز او تجدید منونکي سیسټمونه' } },
    ],
  },
  {
    slug: 'lighting',
    name: { fa: 'روشنایی', en: 'Lighting', ar: 'الإضاءة', af: 'روشنایی' },
    seo: {
      fa: 'روشنایی صنعتی، اداری و تجاری، روشنایی خیابانی و چراغ اضطراری با مصرف بهینه.',
      en: 'Industrial, office and commercial lighting, street lighting and emergency lights with efficient consumption.',
      ar: 'إضاءة صناعية ومكتبية وتجارية وإضاءة الشوارع ومصابيح الطوارئ بكفاءة عالية.',
      af: 'روشنایی صنعتی، اداری و تجاری، روشنایی خیابانی و چراغ اضطراری.',
    },
    children: [
      { slug: 'industrial-lighting', name: { fa: 'روشنایی صنعتی (های‌بی، پروژکتور)', en: 'Industrial Lighting (High Bay, Floodlight)', ar: 'إضاءة صناعية (هاي باي، كشاف)', af: 'صنعتي روښنايي (های بي، پروژکټر)' } },
      { slug: 'office-commercial-lighting', name: { fa: 'روشنایی اداری و تجاری', en: 'Office & Commercial Lighting', ar: 'إضاءة مكتبية وتجارية', af: 'اداري او تجاري روښنايي' } },
      { slug: 'street-lighting', name: { fa: 'روشنایی خیابانی', en: 'Street Lighting', ar: 'إضاءة الشوارع', af: 'د سړک روښنايي' } },
      { slug: 'emergency-lighting', name: { fa: 'چراغ اضطراری', en: 'Emergency Light', ar: 'مصباح الطوارئ', af: 'اضطراري څراغ' } },
    ],
  },
  {
    slug: 'electrical-fittings',
    name: {
      fa: 'اتصالات و یراق برقی',
      en: 'Electrical Fittings',
      ar: 'التوصيلات والملحقات الكهربائية',
      af: 'اتصالات و یراق برقی',
    },
    seo: {
      fa: 'ترمینال و کابل‌شو، کانکتور و کلمپ، داکت و ترانکینگ، لوله برقی و تجهیزات ارت و صاعقه‌گیر.',
      en: 'Terminals and cable lugs, connectors and clamps, ducts and trunking, conduits, earthing and lightning protection.',
      ar: 'أطراف الكابلات والموصلات والمشابك ومجاري الكابلات والمواسير والتأريض ومانعات الصواعق.',
      af: 'ترمینال و کابل‌شو، کانکتور و کلمپ، داکت و ترانکینگ، لوله برقی و تجهیزات ارت.',
    },
    children: [
      { slug: 'terminal-cable-lug', name: { fa: 'ترمینال و کابل‌شو', en: 'Terminal & Cable Lug', ar: 'الأطراف وأطراف الكابلات', af: 'ټرمینال او کابل شو' } },
      { slug: 'connector-clamp', name: { fa: 'کانکتور و کلمپ', en: 'Connector & Clamp', ar: 'الموصل والمشبك', af: 'کانکټر او کلمپ' } },
      { slug: 'duct-trunking', name: { fa: 'داکت و ترانکینگ', en: 'Duct & Trunking', ar: 'مجاري الكابلات', af: 'ډکټ او ټرانکنګ' } },
      { slug: 'conduit-fittings', name: { fa: 'لوله و اتصالات برقی', en: 'Conduit & Fittings', ar: 'المواسير والتوصيلات الكهربائية', af: 'لوله او بریښنایي اتصالات' } },
      { slug: 'earthing-lightning', name: { fa: 'ارت و صاعقه‌گیر', en: 'Earthing & Lightning Protection', ar: 'التأريض ومانع الصواعق', af: 'ارت او صاعقه ګیر' } },
    ],
  },
  {
    slug: 'tools-workshop',
    name: {
      fa: 'ابزار و تجهیزات کارگاهی',
      en: 'Tools & Workshop Equipment',
      ar: 'الأدوات ومعدات الورش',
      af: 'ابزار و تجهیزات کارگاهی',
    },
    seo: {
      fa: 'ابزار برقی و دستی برقکار، تجهیزات ایمنی و تست برای کارگاه‌ها و پروژه‌های صنعتی.',
      en: 'Power and hand tools for electricians, safety and test equipment for workshops and industrial projects.',
      ar: 'أدوات كهربائية ويدوية للكهربائيين ومعدات السلامة والاختبار للورش والمشاريع الصناعية.',
      af: 'ابزار برقی و دستی برقکار، تجهیزات ایمنی و تست برای کارگاه‌ها و پروژه‌های صنعتی.',
    },
    children: [
      { slug: 'power-tools', name: { fa: 'ابزار برقی', en: 'Power Tools', ar: 'أدوات كهربائية', af: 'بریښنایي وسایل' } },
      { slug: 'electrician-hand-tools', name: { fa: 'ابزار دستی برقکار', en: 'Electrician Hand Tools', ar: 'أدوات يدوية للكهربائي', af: 'د بریښنایي لاسي وسایل' } },
      { slug: 'safety-test-equipment', name: { fa: 'تجهیزات ایمنی و تست', en: 'Safety & Test Equipment', ar: 'معدات السلامة والاختبار', af: 'د خوندیتوب او ازموینې تجهیزات' } },
    ],
  },
  {
    slug: 'substation-transmission',
    name: {
      fa: 'تجهیزات پست و شبکه انتقال',
      en: 'Substation & Transmission Equipment',
      ar: 'معدات المحطات الفرعية وشبكات النقل',
      af: 'تجهیزات پست و شبکه انتقال',
    },
    seo: {
      fa: 'تجهیزات پست فشار قوی: ترانس قدرت، بریکر GIS/AIS، سکسیونر، CT/PT، عایق، بوشینگ و تجهیزات خط انتقال.',
      en: 'HV substation equipment: power transformers, GIS/AIS breakers, disconnectors, CT/PT, insulators, bushings and transmission line equipment.',
      ar: 'معدات المحطات الفرعية: محولات القدرة وقواطع GIS/AIS والفاصلات ومحولات CT/PT والعوازل ومعدات خطوط النقل.',
      af: 'تجهیزات پست فشار قوی: ترانس قدرت، بریکر GIS/AIS، سکسیونر، CT/PT، عایق و بوشینگ.',
    },
    children: [
      { slug: 'substation-power-transformer', name: { fa: 'ترانسفورماتور قدرت پست', en: 'Substation Power Transformer', ar: 'محول قدرة المحطة', af: 'د پست قدرت ټرانسفارمر' } },
      { slug: 'substation-switchgear-gis-ais', name: { fa: 'بریکر و تجهیزات کلیدزنی پست (GIS/AIS)', en: 'Substation Switchgear (GIS/AIS)', ar: 'مفاتيح المحطة (GIS/AIS)', af: 'د پست کلیدزني تجهیزات (GIS/AIS)' } },
      { slug: 'substation-disconnector-earthing', name: { fa: 'سکسیونر و ارت‌گیر پست', en: 'Substation Disconnector & Earthing', ar: 'الفاصل والتأريض بالمحطة', af: 'د پست سکسیونر او ارت ګیر' } },
      { slug: 'substation-ct-pt', name: { fa: 'ترانس جریان و ولتاژ پست', en: 'Substation CT / PT', ar: 'محولات التيار والجهد بالمحطة', af: 'د پست CT / PT' } },
      { slug: 'substation-insulator-bushing', name: { fa: 'عایق‌ها و بوشینگ پست', en: 'Substation Insulators & Bushings', ar: 'عوازل وبوشنغات المحطة', af: 'د پست عایقونه او بوشینګونه' } },
      { slug: 'substation-protection-control', name: { fa: 'تجهیزات حفاظت و کنترل پست', en: 'Substation Protection & Control', ar: 'حماية وتحكم المحطة', af: 'د پست حفاظت او کنټرول تجهیزات' } },
      { slug: 'transmission-line-equipment', name: { fa: 'سازه و تجهیزات خط انتقال', en: 'Transmission Line Structures & Equipment', ar: 'هياكل ومعدات خطوط النقل', af: 'د انتقال کرښې جوړښتونه او تجهیزات' } },
    ],
  },
]

function categoryLocaleData(
  node: CategoryNodeSeed,
  parent: string | number | null,
  order: number,
): Record<Locale, Record<string, unknown>> {
  return perLocale((locale) => {
    const name = node.name[locale] ?? node.name.fa ?? node.slug
    const seo = node.seo?.[locale] ?? node.seo?.fa
    return {
      name,
      slug: node.slug,
      parent: parent ?? undefined,
      description: richText(seo ?? name, locale),
      order,
      channels: ['site'],
      ...(seo ? { seo: { description: seo } } : {}),
    }
  })
}

async function seedCategories(): Promise<Record<string, string | number>> {
  const ids: Record<string, string | number> = {}
  let rootOrder = 0
  for (const root of CATEGORY_TREE) {
    rootOrder += 1
    ids[root.slug] = await createLocalizedDraft(
      'categories',
      categoryLocaleData(root, null, rootOrder),
    )
    let childOrder = 0
    for (const child of root.children ?? []) {
      childOrder += 1
      ids[child.slug] = await createLocalizedDraft(
        'categories',
        categoryLocaleData(child, ids[root.slug], childOrder),
      )
    }
  }
  return ids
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

  // ---- Categories (۱۱ دسته اصلی + زیردسته‌ها) — مرجع: docs/azarakhsh-categories.md ----
  const categoryIds = await seedCategories()

  // ---- Products ----
  const productDefs: Array<{
    slug: string
    category: string
    image: string
    brand?: string
    order: number
    sku: string
    price: number
    stock: number
  }> = [
    { slug: 'distribution-transformer-sample', category: 'oil-distribution-transformer', image: '/images/products/transformer.svg', brand: 'parto-electric', order: 1, sku: 'TR-DIST-001', price: 1500000000, stock: 10 },
    { slug: 'power-cable-sample', category: 'lv-power-cable', image: '/images/products/cable.svg', brand: 'gahar-alborz', order: 2, sku: 'CBL-LV-001', price: 8500000, stock: 500 },
    { slug: 'mcb-sample', category: 'mcb', image: '/images/products/mcb.svg', brand: 'dena-electric', order: 3, sku: 'MCB-001', price: 1200000, stock: 200 },
    { slug: 'wall-socket-sample', category: 'electrical-fittings', image: '/images/products/socket.svg', brand: 'negin-pasargad', order: 4, sku: 'FIT-SOCKET-001', price: 450000, stock: 300 },
    { slug: 'led-lamp-sample', category: 'industrial-lighting', image: '/images/products/led.svg', order: 5, sku: 'LED-IND-001', price: 3800000, stock: 150 },
    { slug: 'electrical-panel-sample', category: 'lv-panel', image: '/images/products/panel.svg', order: 6, sku: 'PNL-LV-001', price: 250000000, stock: 5 },
    { slug: 'contactor-sample', category: 'contactor-bimetal', image: '/images/products/contactor.svg', brand: 'dena-electric', order: 7, sku: 'CTR-001', price: 2600000, stock: 120 },
    { slug: 'surge-protector-sample', category: 'earthing-lightning', image: '/images/products/surge.svg', brand: 'dena-electric', order: 8, sku: 'SPD-001', price: 5400000, stock: 80 },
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
          // ---- فیلدهای فروشگاهی (طبق docs/azarakhsh-shop-spec.md) ----
          sku: def.sku,
          productType: 'simple',
          unit: 'عدد',
          hasVariants: false,
          variants: [
            {
              sku: def.sku,
              price: def.price,
              stock: def.stock,
              reserved: 0,
              lowStockThreshold: 5,
              isActive: true,
            },
          ],
        }
        return base
      }),
    )
    productIds[def.slug] = id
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

const SEED_ASSETS_DIR = path.resolve(process.cwd(), 'seed-assets')

type DigitransfoProduct = {
  id: string
  sku: string
  title: string
  brand: string
  category: string
  price_rial: number
  inventory_count: number
  description: string
  specs: Record<string, string>
  images: string[]
}

const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹']
function toPersianDigits(value: string | number): string {
  return String(value).replace(/[0-9]/g, (digit) => PERSIAN_DIGITS[Number(digit)])
}

const ARABIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩']
function toArabicDigits(value: string | number): string {
  return String(value).replace(/[0-9]/g, (digit) => ARABIC_DIGITS[Number(digit)])
}

/** ارقام هر زبان: لاتین برای en، عربی برای ar، و ارقام فارسی/دری برای fa و af. */
function digitsFor(locale: Locale, value: string | number): string {
  if (locale === 'en') return String(value)
  if (locale === 'ar') return toArabicDigits(value)
  return toPersianDigits(value)
}

/** ترجمه عنوان مشخصات فنی — کلیدها همان عنوان‌های فارسی منبع digitransfo هستند. */
const SPEC_LABELS: Record<string, Record<Locale, string>> = {
  'رنگ (RAL)': { fa: 'رنگ (RAL)', en: 'Color (RAL)', ar: 'اللون (RAL)', af: 'رنگ (RAL)' },
  سازنده: { fa: 'سازنده', en: 'Manufacturer', ar: 'الشركة المصنعة', af: 'جوړونکی' },
  گارانتی: { fa: 'گارانتی', en: 'Warranty', ar: 'الضمان', af: 'تضمین' },
  'فرکانس (HZ)': { fa: 'فرکانس (هرتز)', en: 'Frequency (Hz)', ar: 'التردد (هرتز)', af: 'فریکونسي (هرتز)' },
  'توان و رده': { fa: 'توان و رده', en: 'Power & Class', ar: 'القدرة والرتبة', af: 'توان او کټګوري' },
  'گروه اتصال': { fa: 'گروه اتصال', en: 'Vector Group', ar: 'مجموعة التوصيل', af: 'د اتصال ګروپ' },
  'توان نامی (KVA)': {
    fa: 'توان نامی (کیلوولت‌آمپر)',
    en: 'Rated Power (kVA)',
    ar: 'القدرة المقدرة (كيلوفولت أمبير)',
    af: 'نامی توان (کیلوولت آمپر)',
  },
  'امپدانس (درصد)': { fa: 'امپدانس (درصد)', en: 'Impedance (%)', ar: 'المعاوقة (%)', af: 'امپیدانس (سلنه)' },
  'تلفات بار (وات)': { fa: 'تلفات بار (وات)', en: 'Load Loss (W)', ar: 'فقد الحمل (واط)', af: 'د بار ضایعات (واټ)' },
  'نوع خنک کنندگی': { fa: 'نوع خنک‌کنندگی', en: 'Cooling Type', ar: 'نوع التبريد', af: 'د سړولو ډول' },
  'تنظیم ولتاژ (درصد)': {
    fa: 'تنظیم ولتاژ (درصد)',
    en: 'Voltage Regulation (%)',
    ar: 'تنظيم الجهد (%)',
    af: 'د ولتاژ تنظیم (سلنه)',
  },
  'تلفات بی باری (وات)': {
    fa: 'تلفات بی‌باری (وات)',
    en: 'No-load Loss (W)',
    ar: 'فقد اللاحمل (واط)',
    af: 'د بې باري ضایعات (واټ)',
  },
  'دمای محیط (سانتیگراد)': {
    fa: 'دمای محیط (سانتیگراد)',
    en: 'Ambient Temperature (°C)',
    ar: 'درجة حرارة المحيط (°م)',
    af: 'د چاپیریال تودوخه (سانتيګراد)',
  },
  'جریان اسمی اولیه (آمپر)': {
    fa: 'جریان اسمی اولیه (آمپر)',
    en: 'Rated Primary Current (A)',
    ar: 'التيار الاسمي الأولي (أمبير)',
    af: 'نامی لومړني جریان (آمپیر)',
  },
  'ارتفاع از سطح دریا (متر)': {
    fa: 'ارتفاع از سطح دریا (متر)',
    en: 'Altitude (m)',
    ar: 'الارتفاع عن سطح البحر (م)',
    af: 'د بحر له سطحې لوړوالی (متر)',
  },
  'جریان اسمی ثانویه (آمپر)': {
    fa: 'جریان اسمی ثانویه (آمپر)',
    en: 'Rated Secondary Current (A)',
    ar: 'التيار الاسمي الثانوي (أمبير)',
    af: 'نامی دوهم جریان (آمپیر)',
  },
  'ولتاژ اولیه / ولتاژ ثانویه (کیلو ولت)': {
    fa: 'ولتاژ اولیه / ثانویه (کیلوولت)',
    en: 'Primary / Secondary Voltage (kV)',
    ar: 'الجهد الأولي / الثانوي (كيلوفولت)',
    af: 'لومړنی / دوهم ولتاژ (کیلوولت)',
  },
  'ولتاژ تست عایق بندی (کیلوولت) ثانویه/اولیه': {
    fa: 'ولتاژ تست عایق‌بندی (کیلوولت) ثانویه/اولیه',
    en: 'Insulation Test Voltage (kV) Sec./Pri.',
    ar: 'جهد اختبار العزل (كيلوفولت) الثانوي/الأولي',
    af: 'د عایق ازموینې ولتاژ (کیلوولت) دوهم/لومړنی',
  },
}

function translateSpecLabel(label: string, locale: Locale): string {
  return SPEC_LABELS[label]?.[locale] ?? label
}

/** مقادیر مشخصاتی که متن فارسی‌اند (بقیه کد/عدد و مشترک‌اند). */
const SPEC_VALUES: Record<string, Record<Locale, string>> = {
  نیروترانسفو: { fa: 'نیروترانسفو', en: 'Niro Transfo', ar: 'نيرو ترانسفو', af: 'نیرو ترانسفو' },
  '2ساله تعویض': {
    fa: '۲ساله تعویض',
    en: '2-year replacement',
    ar: 'استبدال لمدة سنتين',
    af: 'دوه کلن بدلون',
  },
  تعمیر: { fa: 'تعمیر', en: 'Repair', ar: 'إصلاح', af: 'ترمیم' },
}

function translateSpecValue(value: string, locale: Locale): string {
  return SPEC_VALUES[value]?.[locale] ?? value
}

/** نام ترجمه‌شده محصول واقعی — فارسی همان عنوان اصلی منبع می‌ماند. */
function realProductName(locale: Locale, kva: string, faTitle: string): string {
  const k = digitsFor(locale, kva)
  switch (locale) {
    case 'en':
      return `Low-loss Distribution Transformer ${k} kVA — Niro Transfo`
    case 'ar':
      return `محول توزيع منخفض الفقد ${k} كيلوفولت أمبير — نيرو ترانسفو`
    case 'af':
      return `کم‌تلفات توزیع ټرانسفارمر ${k} کیلوولت آمپر — نیرو ترانسفو`
    default:
      return faTitle
  }
}

/** خلاصه ترجمه‌شده محصول واقعی. */
function realProductSummary(locale: Locale, kva: string): string {
  const k = digitsFor(locale, kva)
  switch (locale) {
    case 'en':
      return `Low-loss oil-immersed distribution transformer, ${k} kVA, manufactured by Niro Transfo, suitable for medium-voltage distribution networks.`
    case 'ar':
      return `محول توزيع زيتي منخفض الفقد بقدرة ${k} كيلوفولت أمبير، من إنتاج نيرو ترانسفو، مناسب لشبكات التوزيع ذات الجهد المتوسط.`
    case 'af':
      return `کم‌تلفات د تېل ډوب توزیع ټرانسفارمر، ${k} کیلوولت آمپر، د نيرو ترانسفو جوړ شوی، د منځني ولتاژ د توزیع شبکو لپاره مناسب.`
    default:
      return `ترانسفورماتور توزیع کم‌تلفات ${k} کیلوولت‌آمپر، ساخت نیروترانسفو، مناسب شبکه‌های توزیع فشار متوسط.`
  }
}

async function seedShopSettings() {
  await payload.updateGlobal({
    slug: 'shop-settings',
    data: {
      company: {
        legalName: 'آذرخش نیروی بنیان صنعت',
        brandName: 'آذرخش',
        address: 'تهران، خیابان حسن‌آباد، پاساژ فجر، پلاک ۹۵',
        phone: '02133904008',
        email: 'info@anbsgroup.com',
      },
      currency: 'IRR',
      displayUnit: 'toman',
      taxRate: 10,
      taxIncluded: false,
      orderNumberPrefix: 'AZ',
      orderNumberCounter: 0,
      orderNumberYear: 1405,
      invoiceNumberPrefix: 'AZ-INV',
      invoiceNumberCounter: 0,
      paymentGateways: [
        { gateway: 'saman', title: 'سامان (SEP)', description: 'درگاه بانک سامان', isActive: false, order: 1 },
        { gateway: 'pasargad', title: 'پاسارگاد (PEP)', description: 'درگاه بانک پاسارگاد', isActive: false, order: 2 },
        { gateway: 'manual', title: 'کارت به کارت / پرداخت در محل', isActive: true, order: 3 },
      ],
      minOrderAmount: 0,
      stockReservationMinutes: 30,
      b2b: { autoApprove: false, requireDocuments: true },
    } as never,
    overrideAccess: true,
  })
  payload.logger.info('Shop settings seeded')
}

/**
 * ۱۶ محصول واقعی ترانسفورماتور (نیرو ترانسفو) — منبع: seed-assets/digitransfo_products.json
 * تصاویر در seed-assets/digitransfo با نام‌های یکتا ذخیره شده‌اند.
 */
async function seedRealProducts() {
  const jsonPath = path.join(SEED_ASSETS_DIR, 'digitransfo_products.json')
  if (!fs.existsSync(jsonPath)) {
    payload.logger.warn(`Real products file not found: ${jsonPath}`)
    return
  }
  const products = JSON.parse(fs.readFileSync(jsonPath, 'utf8')) as DigitransfoProduct[]
  const imagesDir = path.join(SEED_ASSETS_DIR, 'digitransfo')
  const imageFiles = fs.existsSync(imagesDir) ? fs.readdirSync(imagesDir) : []

  const brandId = await createLocalizedDraft(
    'brands',
    perLocale((locale) => ({
      name:
        locale === 'en'
          ? 'Niro Transfo'
          : locale === 'ar'
            ? 'نيرو ترانسفو'
            : 'نیروترانسفو',
      slug: 'niro-transfo',
      description: richText(
        locale === 'en'
          ? 'Niro Transfo — manufacturer of low-loss oil distribution transformers.'
          : 'نیروترانسفو — تولیدکننده ترانسفورماتورهای توزیع روغنی کم‌تلفات.',
        locale,
      ),
      order: 10,
      channels: ['site'],
    })),
  )

  const categoryId = await findExisting('categories', 'oil-distribution-transformer')

  for (const product of products) {
    const kva = product.specs?.powerKVA || ''
    if (!kva) continue
    const slug = `low-loss-transformer-${kva}kva`
    const filename = imageFiles.find((file) => file === `transformer-${kva}KVA.jpg` || file === `transformer-${kva}KVA.png`)
    const mediaId = filename
      ? await uploadMediaFromFile(
          path.join(imagesDir, filename),
          filename,
          perLocale((locale) => realProductName(locale, kva, product.title)),
        )
      : null

    await createLocalizedDraft(
      'products',
      perLocale((locale) => {
        const specs = Object.entries(product.specs ?? {})
          .filter(([key]) => key !== 'powerKVA' && key !== 'primaryVoltageKV')
          .map(([label, value]) => ({
            label: translateSpecLabel(label, locale),
            value: translateSpecValue(value, locale),
          }))

        const summary = realProductSummary(locale, kva)
        const descriptionText = [summary, ...specs.map((spec) => `${spec.label}: ${spec.value}`)].join('\n')

        return {
          name: realProductName(locale, kva, product.title),
          slug,
          shortDescription: summary,
          description: richText(descriptionText, locale),
          category: categoryId ?? undefined,
          brand: brandId,
          gallery: mediaId ? [mediaId] : [],
          specs,
          features: [],
          channels: ['site'],
          sku: product.sku,
          productType: 'simple',
          voltageLevel: 'MV',
          unit: 'دستگاه',
          warrantyMonths: 24,
          countryOfOrigin: 'ایران',
          hasVariants: false,
          variants: [
            {
              sku: product.sku,
              price: product.price_rial || 0,
              stock: product.inventory_count || 0,
              reserved: 0,
              lowStockThreshold: 5,
              isActive: true,
            },
          ],
        }
      }),
    )
  }
  payload.logger.info(`Real products seeded: ${products.length}`)
}

await seedAdmin()
await seedSettings()
await seedShopSettings()
await seedCatalog()
await seedArticles()
await seedRealProducts()

payload.logger.info('Seed completed')
process.exit(0)
