import type { CollectionConfig } from 'payload'

import { allowRoles, fieldAllowRoles, publicReadPublished } from '../access/helpers'
import {
  CATALOG_MANAGE_ROLES,
  CATALOG_UPDATE_ROLES,
  PUBLISH_ROLES,
} from '../access/roles'
import type { Locale } from '../lib/constants'
import { channelsField, seoField, slugField, workflowFields } from '../lib/fields'
import { workflowAfterChange, workflowBeforeChange } from '../lib/workflow'

const workflowOptions = {
  collection: 'products',
  publishRoles: [...CATALOG_MANAGE_ROLES],
  reviewerRoles: PUBLISH_ROLES,
  requiredPaths: [
    'name',
    'slug',
    'shortDescription',
    'description',
    'specs.*.label',
    'specs.*.value',
    'features.*.text',
  ],
  publicPath: (slug: string, locale: Locale) => `/${locale}/products/${slug}`,
  tags: (doc: Record<string, unknown>) => [
    'products',
    `product:${doc.slug ?? doc.id}`,
    `product-id:${doc.id}`,
    'home',
  ],
}

export const Products: CollectionConfig = {
  slug: 'products',
  labels: { singular: 'محصول', plural: 'محصولات' },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'slug', 'category', 'brand', 'updatedAt'],
    group: 'کاتالوگ',
  },
  versions: { drafts: true },
  access: {
    read: publicReadPublished,
    create: allowRoles(...CATALOG_MANAGE_ROLES),
    update: allowRoles(...CATALOG_UPDATE_ROLES),
    delete: allowRoles('super-admin', 'admin'),
  },
  hooks: {
    beforeChange: [workflowBeforeChange(workflowOptions)],
    afterChange: [workflowAfterChange(workflowOptions)],
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      label: 'نام محصول',
      localized: true,
      required: true,
    },
    slugField(),
    {
      name: 'shortDescription',
      type: 'textarea',
      label: 'خلاصه محصول',
      localized: true,
      required: true,
      maxLength: 400,
    },
    {
      name: 'description',
      type: 'richText',
      label: 'توضیحات کامل',
      localized: true,
      required: true,
    },
    {
      name: 'brand',
      type: 'relationship',
      relationTo: 'brands',
      label: 'برند',
    },
    {
      name: 'category',
      type: 'relationship',
      relationTo: 'categories',
      label: 'دسته‌بندی',
      required: true,
    },
    {
      name: 'gallery',
      type: 'upload',
      relationTo: 'media',
      label: 'گالری تصاویر',
      hasMany: true,
    },
    {
      name: 'specs',
      type: 'array',
      label: 'مشخصات فنی',
      labels: { singular: 'مشخصه', plural: 'مشخصات' },
      fields: [
        { name: 'group', type: 'text', label: 'گروه', localized: true },
        { name: 'label', type: 'text', label: 'عنوان', localized: true, required: true },
        { name: 'value', type: 'text', label: 'مقدار', localized: true, required: true },
        { name: 'unit', type: 'text', label: 'واحد' },
      ],
    },
    {
      name: 'features',
      type: 'array',
      label: 'ویژگی‌ها',
      labels: { singular: 'ویژگی', plural: 'ویژگی‌ها' },
      fields: [
        { name: 'text', type: 'text', label: 'متن ویژگی', localized: true, required: true },
      ],
    },
    // ---- فیلدهای فروشگاهی (طبق docs/azarakhsh-shop-spec.md) ----
    {
      name: 'sku',
      type: 'text',
      label: 'کد کالا (SKU محصول)',
      unique: true,
      index: true,
      admin: { description: 'کد یکتای محصول؛ برای محصول بدون واریانت همان SKU واریانت پیش‌فرض است.' },
    },
    {
      name: 'productType',
      type: 'select',
      label: 'نوع محصول',
      defaultValue: 'simple',
      options: [
        { label: 'ساده', value: 'simple' },
        { label: 'متغیر (دارای واریانت)', value: 'variable' },
      ],
    },
    {
      name: 'voltageLevel',
      type: 'select',
      label: 'سطح ولتاژ',
      index: true,
      options: [
        { label: 'فشار ضعیف (LV)', value: 'LV' },
        { label: 'فشار متوسط (MV)', value: 'MV' },
        { label: 'فشار قوی (HV)', value: 'HV' },
        { label: 'نامشخص', value: 'NA' },
      ],
    },
    {
      name: 'unit',
      type: 'select',
      label: 'واحد فروش',
      options: [
        { label: 'عدد', value: 'عدد' },
        { label: 'متر', value: 'متر' },
        { label: 'حلقه', value: 'حلقه' },
        { label: 'دستگاه', value: 'دستگاه' },
        { label: 'کیلوگرم', value: 'کیلوگرم' },
        { label: 'بسته', value: 'بسته' },
      ],
    },
    {
      name: 'weightGrams',
      type: 'number',
      label: 'وزن (گرم)',
      min: 0,
      admin: { description: 'برای محاسبه هزینه ارسال.' },
    },
    {
      name: 'dimensions',
      type: 'group',
      label: 'ابعاد (سانتی‌متر)',
      fields: [
        { name: 'length', type: 'number', min: 0, label: 'طول' },
        { name: 'width', type: 'number', min: 0, label: 'عرض' },
        { name: 'height', type: 'number', min: 0, label: 'ارتفاع' },
      ],
    },
    { name: 'warrantyMonths', type: 'number', label: 'گارانتی (ماه)', min: 0 },
    { name: 'countryOfOrigin', type: 'text', label: 'کشور سازنده' },
    { name: 'hsCode', type: 'text', label: 'کد تعرفه گمرکی (HS)' },
    {
      name: 'hasVariants',
      type: 'checkbox',
      label: 'دارای واریانت',
      defaultValue: false,
      admin: {
        description:
          'اگر خاموش باشد، یک واریانت پیش‌فرض با SKU محصول به‌صورت منطقی در نظر گرفته می‌شود.',
      },
    },
    {
      name: 'variantOptions',
      type: 'array',
      label: 'گزینه‌های واریانت',
      admin: { description: 'مثال: آمپراژ → ۶A، ۱۰A، ۱۶A' },
      fields: [
        { name: 'name', type: 'text', label: 'نام گزینه', localized: true, required: true },
        {
          name: 'values',
          type: 'array',
          label: 'مقادیر',
          fields: [{ name: 'value', type: 'text', label: 'مقدار', localized: true, required: true }],
        },
      ],
    },
    {
      name: 'variants',
      type: 'array',
      label: 'واریانت‌ها',
      labels: { singular: 'واریانت', plural: 'واریانت‌ها' },
      admin: {
        description: 'همه‌جا با variantId کار می‌شود؛ موجودی نمایشی = stock - reserved.',
      },
      fields: [
        { name: 'sku', type: 'text', label: 'SKU واریانت', required: true, index: true },
        { name: 'barcode', type: 'text', label: 'بارکد' },
        {
          name: 'optionValues',
          type: 'array',
          label: 'مقادیر گزینه',
          fields: [
            { name: 'option', type: 'text', label: 'گزینه', required: true },
            { name: 'value', type: 'text', label: 'مقدار', required: true },
          ],
        },
        {
          name: 'price',
          type: 'number',
          label: 'قیمت مصرف‌کننده (ریال)',
          required: true,
          min: 0,
        },
        { name: 'wholesalePrice', type: 'number', label: 'قیمت همکار (ریال)', min: 0 },
        { name: 'compareAtPrice', type: 'number', label: 'قیمت قبل از تخفیف (ریال)', min: 0 },
        {
          name: 'costPrice',
          type: 'number',
          label: 'بهای تمام‌شده (ریال)',
          min: 0,
          access: { read: fieldAllowRoles('super-admin', 'admin', 'accountant') },
        },
        { name: 'stock', type: 'number', label: 'موجودی', required: true, defaultValue: 0, min: 0 },
        {
          name: 'reserved',
          type: 'number',
          label: 'رزروشده',
          defaultValue: 0,
          min: 0,
          admin: { readOnly: true },
        },
        { name: 'lowStockThreshold', type: 'number', label: 'حد هشدار موجودی', defaultValue: 5, min: 0 },
        { name: 'weightGrams', type: 'number', label: 'وزن واریانت (گرم)', min: 0 },
        { name: 'image', type: 'upload', relationTo: 'media', label: 'تصویر واریانت' },
        { name: 'isActive', type: 'checkbox', label: 'فعال', defaultValue: true },
      ],
    },
    {
      name: 'tags',
      type: 'array',
      label: 'برچسب‌ها',
      fields: [{ name: 'tag', type: 'text', label: 'برچسب' }],
    },
    { name: 'isFeatured', type: 'checkbox', label: 'محصول ویژه', defaultValue: false },
    {
      name: 'datasheet',
      type: 'upload',
      relationTo: 'media',
      label: 'دیتاشیت (PDF)',
    },
    {
      name: 'relatedProducts',
      type: 'relationship',
      relationTo: 'products',
      label: 'محصولات مرتبط',
      hasMany: true,
    },
    channelsField(),
    ...workflowFields(),
    seoField(),
  ],
}
