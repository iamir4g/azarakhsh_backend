import type { CollectionConfig } from 'payload'

import { allowRoles, staffOnly } from '../access/helpers'
import { LOCALES } from '../lib/constants'

export const Redirects: CollectionConfig = {
  slug: 'redirects',
  labels: { singular: 'ریدایرکت', plural: 'ریدایرکت‌ها' },
  admin: {
    useAsTitle: 'fromPath',
    defaultColumns: ['fromPath', 'toPath', 'statusCode', 'active'],
    group: 'سئو',
  },
  access: {
    read: staffOnly,
    create: allowRoles('super-admin', 'admin', 'editor', 'seo-manager'),
    update: allowRoles('super-admin', 'admin', 'editor', 'seo-manager'),
    delete: allowRoles('super-admin', 'admin'),
  },
  fields: [
    {
      name: 'fromPath',
      type: 'text',
      label: 'از مسیر',
      required: true,
      index: true,
      validate: (value: unknown) =>
        typeof value === 'string' && value.startsWith('/')
          ? true
          : 'مسیر باید با / شروع شود (مثال: /fa/products/old-slug)',
    },
    {
      name: 'toPath',
      type: 'text',
      label: 'به مسیر',
      required: true,
      validate: (value: unknown) =>
        typeof value === 'string' && value.startsWith('/')
          ? true
          : 'مسیر باید با / شروع شود',
    },
    {
      name: 'statusCode',
      type: 'select',
      label: 'کد وضعیت',
      required: true,
      defaultValue: '301',
      options: [
        { label: '301 (دائمی)', value: '301' },
        { label: '302 (موقت)', value: '302' },
      ],
    },
    {
      name: 'locale',
      type: 'select',
      label: 'زبان (اختیاری)',
      options: LOCALES.map((locale) => ({ label: locale, value: locale })),
    },
    {
      name: 'active',
      type: 'checkbox',
      label: 'فعال',
      defaultValue: true,
    },
    {
      name: 'note',
      type: 'text',
      label: 'یادداشت',
    },
  ],
}
