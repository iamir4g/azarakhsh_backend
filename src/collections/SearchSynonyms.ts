import type { CollectionConfig } from 'payload'

import { allowRoles, staffOnly } from '../access/helpers'
import { ADMIN_ROLES, COMMERCE_ROLES } from '../access/roles'

export const SearchSynonyms: CollectionConfig = {
  slug: 'search-synonyms',
  labels: { singular: 'مترادف جست‌وجو', plural: 'مترادف‌های جست‌وجو' },
  admin: {
    useAsTitle: 'term',
    defaultColumns: ['term', 'synonyms', 'isActive'],
    group: 'فروشگاه',
    description: 'مترادف‌ها در زمان جست‌وجو به کوئری اضافه می‌شوند (OR).',
  },
  access: {
    read: staffOnly,
    create: allowRoles(...COMMERCE_ROLES),
    update: allowRoles(...COMMERCE_ROLES),
    delete: allowRoles(...ADMIN_ROLES),
  },
  fields: [
    { name: 'term', type: 'text', label: 'واژه', required: true, unique: true, index: true },
    {
      name: 'synonyms',
      type: 'array',
      label: 'مترادف‌ها',
      fields: [{ name: 'value', type: 'text', label: 'مترادف', required: true }],
    },
    { name: 'isActive', type: 'checkbox', label: 'فعال', defaultValue: true },
  ],
}
