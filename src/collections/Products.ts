import type { CollectionConfig } from 'payload'

import { allowRoles, publicReadPublished } from '../access/helpers'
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
        { name: 'label', type: 'text', label: 'عنوان', localized: true, required: true },
        { name: 'value', type: 'text', label: 'مقدار', localized: true, required: true },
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
