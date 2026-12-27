import type { CollectionConfig } from 'payload'

import { allowRoles } from '../access/helpers'
import { COMMERCE_ROLES, STAFF_READ_ROLES } from '../access/roles'

export const InventoryMovements: CollectionConfig = {
  slug: 'inventory-movements',
  labels: { singular: 'حرکت موجودی', plural: 'حرکات موجودی' },
  admin: {
    useAsTitle: 'reason',
    defaultColumns: ['variant', 'location', 'delta', 'reason', 'createdAt'],
    group: 'فروشگاه',
    description: 'دفتر غیرقابل تغییر حرکات موجودی (افزایش/کاهش با دلیل و مرجع).',
  },
  access: {
    read: allowRoles(...STAFF_READ_ROLES),
    create: allowRoles(...COMMERCE_ROLES),
    update: () => false,
    delete: () => false,
  },
  fields: [
    {
      name: 'variant',
      type: 'relationship',
      relationTo: 'product-variants',
      label: 'واریانت',
      required: true,
      index: true,
    },
    {
      name: 'location',
      type: 'text',
      label: 'انبار / مکان',
      required: true,
      defaultValue: 'main',
    },
    {
      name: 'delta',
      type: 'number',
      label: 'تغییر (مثبت/منفی)',
      required: true,
    },
    {
      name: 'reason',
      type: 'select',
      label: 'دلیل',
      required: true,
      options: [
        { label: 'فروش', value: 'sale' },
        { label: 'مرجوعی', value: 'return' },
        { label: 'اصلاح دستی', value: 'adjustment' },
        { label: 'ورود اولیه', value: 'import' },
      ],
    },
    {
      name: 'ref',
      type: 'text',
      label: 'مرجع (شماره سفارش و…)',
    },
    {
      name: 'note',
      type: 'textarea',
      label: 'یادداشت',
    },
    {
      name: 'createdBy',
      type: 'relationship',
      relationTo: 'users',
      label: 'ثبت‌کننده',
      admin: { readOnly: true },
    },
  ],
  hooks: {
    beforeChange: [
      ({ data, req, operation }) => {
        if (operation === 'create' && req.user?.id) {
          data.createdBy = req.user.id
        }
        return data
      },
    ],
  },
}
