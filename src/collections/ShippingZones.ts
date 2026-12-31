import type { CollectionConfig } from 'payload'

import { allowRoles, staffOnly } from '../access/helpers'
import { ADMIN_ROLES, COMMERCE_ROLES } from '../access/roles'

export const ShippingZones: CollectionConfig = {
  slug: 'shipping-zones',
  labels: { singular: 'منطقه ارسال', plural: 'مناطق ارسال' },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'isActive'],
    group: 'فروشگاه',
    description: 'مناطق جغرافیایی برای قواعد ارسال (استان/شهر).',
  },
  access: {
    read: staffOnly,
    create: allowRoles(...COMMERCE_ROLES),
    update: allowRoles(...COMMERCE_ROLES),
    delete: allowRoles(...ADMIN_ROLES),
  },
  fields: [
    { name: 'name', type: 'text', label: 'نام منطقه', required: true },
    {
      name: 'provinces',
      type: 'array',
      label: 'استان‌ها',
      admin: { description: 'اگر خالی باشد یعنی «همه مناطق».' },
      fields: [{ name: 'name', type: 'text', label: 'نام استان', required: true }],
    },
    {
      name: 'cities',
      type: 'array',
      label: 'شهرها (اختیاری)',
      fields: [{ name: 'name', type: 'text', label: 'نام شهر', required: true }],
    },
    { name: 'isActive', type: 'checkbox', label: 'فعال', defaultValue: true },
  ],
}
