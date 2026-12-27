import path from 'path'
import type { CollectionConfig } from 'payload'
import { fileURLToPath } from 'url'

import { publicRead } from '../access'
import { allowRoles } from '../access/helpers'
import {
  ALL_ROLES,
  CATALOG_MANAGE_ROLES,
  COMMERCE_ROLES,
  ARTICLE_EDIT_ROLES,
  SUPER_ADMIN_ROLES,
} from '../access/roles'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

const adminRoles = [...new Set([...CATALOG_MANAGE_ROLES, ...COMMERCE_ROLES, ...ARTICLE_EDIT_ROLES, ...SUPER_ADMIN_ROLES])]

export const Media: CollectionConfig = {
  slug: 'media',
  admin: {
    useAsTitle: 'filename',
    group: 'محتوا',
    description: 'تصاویر و فایل‌های دیتاشیت. متن جایگزین (alt) برای هر ۴ زبان الزامی است.',
  },
  access: {
    // Media is not draft-enabled; uploaded files are public assets.
    // (Using a `_status` constraint here breaks Payload's file access check.)
    read: publicRead,
    create: allowRoles(...adminRoles),
    update: allowRoles(...adminRoles),
    delete: allowRoles('super-admin', 'admin', 'catalog-manager', 'editor'),
  },
  upload: {
    staticDir: process.env.MEDIA_DIR
      ? path.resolve(process.env.MEDIA_DIR)
      : path.resolve(dirname, '../../media'),
    mimeTypes: ['image/*', 'application/pdf'],
    imageSizes: [
      { name: 'thumbnail', width: 400, height: 300, position: 'centre' },
      { name: 'card', width: 768, height: 576, position: 'centre' },
      { name: 'og', width: 1200, height: 630, position: 'centre' },
    ],
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      label: 'متن جایگزین (alt)',
      localized: true,
      required: true,
    },
    {
      name: 'caption',
      type: 'text',
      label: 'توضیح تصویر',
      localized: true,
    },
    {
      name: 'focalPoint',
      type: 'group',
      label: 'نقطه کانونی',
      admin: {
        description: 'مختصات نسبی بین ۰ و ۱',
      },
      fields: [
        { name: 'x', type: 'number', min: 0, max: 1, defaultValue: 0.5 },
        { name: 'y', type: 'number', min: 0, max: 1, defaultValue: 0.5 },
      ],
    },
  ],
}
