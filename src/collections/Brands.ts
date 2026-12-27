import type { CollectionConfig } from 'payload'

import { allowRoles, publicReadPublished } from '../access/helpers'
import {
  CATALOG_MANAGE_ROLES,
  CATALOG_UPDATE_ROLES,
  PUBLISH_ROLES,
} from '../access/roles'
import { channelsField, seoField, slugField, workflowFields } from '../lib/fields'
import { workflowAfterChange, workflowBeforeChange } from '../lib/workflow'

const workflowOptions = {
  collection: 'brands',
  publishRoles: [...CATALOG_MANAGE_ROLES],
  reviewerRoles: PUBLISH_ROLES,
  requiredPaths: ['name', 'slug', 'description'],
  tags: (doc: Record<string, unknown>) => ['brands', `brand:${doc.slug ?? doc.id}`, 'home'],
}

export const Brands: CollectionConfig = {
  slug: 'brands',
  labels: { singular: 'برند', plural: 'برندها' },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'slug', 'order', 'updatedAt'],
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
      label: 'نام برند',
      localized: true,
      required: true,
    },
    slugField(),
    {
      name: 'logo',
      type: 'upload',
      relationTo: 'media',
      label: 'لوگو',
    },
    {
      name: 'description',
      type: 'richText',
      label: 'توضیح برند',
      localized: true,
      required: true,
    },
    {
      name: 'website',
      type: 'text',
      label: 'وب‌سایت',
      admin: { description: 'آدرس کامل با https://' },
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
