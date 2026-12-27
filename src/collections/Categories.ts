import type { CollectionConfig } from 'payload'

import { allowRoles, publicReadPublished } from '../access/helpers'
import {
  CATALOG_MANAGE_ROLES,
  CATALOG_UPDATE_ROLES,
  PUBLISH_ROLES,
} from '../access/roles'
import { channelsField, seoField, slugField, workflowFields } from '../lib/fields'
import type { Locale } from '../lib/constants'
import { workflowAfterChange, workflowBeforeChange } from '../lib/workflow'

const workflowOptions = {
  collection: 'categories',
  publishRoles: [...CATALOG_MANAGE_ROLES],
  reviewerRoles: PUBLISH_ROLES,
  requiredPaths: ['name', 'slug', 'description'],
  publicPath: (slug: string, locale: Locale) => `/${locale}/products/category/${slug}`,
  tags: (doc: Record<string, unknown>) => [
    'categories',
    `category:${doc.slug ?? doc.id}`,
    'products',
    'home',
  ],
}

export const Categories: CollectionConfig = {
  slug: 'categories',
  labels: { singular: 'دسته‌بندی', plural: 'دسته‌بندی‌ها' },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'slug', 'parent', 'order', 'updatedAt'],
    group: 'کاتالوگ',
    description: 'برای ساخت زیردسته، در فیلد «دسته والد» دسته بالاتر را انتخاب کنید.',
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
      label: 'نام دسته',
      localized: true,
      required: true,
    },
    slugField(),
    {
      name: 'parent',
      type: 'relationship',
      relationTo: 'categories',
      label: 'دسته والد',
      admin: {
        description: 'اختیاری — برای ساخت زیردسته پر کنید.',
      },
    },
    {
      name: 'description',
      type: 'richText',
      label: 'توضیح دسته',
      localized: true,
      required: true,
    },
    {
      name: 'image',
      type: 'upload',
      relationTo: 'media',
      label: 'تصویر دسته',
    },
    {
      name: 'order',
      type: 'number',
      label: 'ترتیب نمایش',
      defaultValue: 0,
      admin: { position: 'sidebar' },
    },
    channelsField(),
    ...workflowFields(),
    seoField(),
  ],
}
