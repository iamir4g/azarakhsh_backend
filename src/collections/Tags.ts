import type { CollectionConfig } from 'payload'

import { allowRoles, publicReadPublished } from '../access/helpers'
import { ARTICLE_EDIT_ROLES, ARTICLE_UPDATE_ROLES } from '../access/roles'
import { slugField } from '../lib/fields'

export const Tags: CollectionConfig = {
  slug: 'tags',
  labels: { singular: 'تگ', plural: 'تگ‌ها' },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'slug'],
    group: 'محتوا',
  },
  access: {
    read: publicReadPublished,
    create: allowRoles(...ARTICLE_EDIT_ROLES),
    update: allowRoles(...ARTICLE_UPDATE_ROLES),
    delete: allowRoles('super-admin', 'admin', 'editor'),
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      label: 'نام تگ',
      localized: true,
      required: true,
    },
    slugField(),
  ],
}
