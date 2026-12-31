import type { CollectionConfig } from 'payload'

import { allowRoles } from '../access/helpers'
import { STAFF_READ_ROLES, WAREHOUSE_ROLES, COMMERCE_ROLES } from '../access/roles'

const writeRoles = [...new Set([...WAREHOUSE_ROLES, ...COMMERCE_ROLES])]

export const StockMovements: CollectionConfig = {
  slug: 'stock-movements',
  labels: { singular: 'حرکت موجودی', plural: 'حرکات موجودی' },
  admin: {
    useAsTitle: 'type',
    defaultColumns: ['product', 'sku', 'type', 'quantity', 'balanceAfter', 'createdAt'],
    group: 'فروشگاه',
    description: 'دفتر غیرقابل تغییر حرکات موجودی (افزایش/کاهش با دلیل و مرجع).',
  },
  access: {
    read: allowRoles(...STAFF_READ_ROLES),
    create: allowRoles(...writeRoles),
    update: () => false,
    delete: () => false,
  },
  fields: [
    {
      name: 'product',
      type: 'relationship',
      relationTo: 'products',
      label: 'محصول',
      required: true,
      index: true,
    },
    { name: 'variantId', type: 'text', label: 'شناسه واریانت', index: true },
    { name: 'sku', type: 'text', label: 'SKU' },
    {
      name: 'type',
      type: 'select',
      label: 'نوع',
      required: true,
      options: [
        { label: 'خرید', value: 'purchase' },
        { label: 'فروش', value: 'sale' },
        { label: 'مرجوعی', value: 'return' },
        { label: 'اصلاح دستی', value: 'adjustment' },
        { label: 'انتقال ورودی', value: 'transfer_in' },
        { label: 'انتقال خروجی', value: 'transfer_out' },
        { label: 'خرابی', value: 'damage' },
      ],
    },
    { name: 'quantity', type: 'number', label: 'مقدار (مثبت/منفی)', required: true },
    { name: 'balanceAfter', type: 'number', label: 'مانده پس از حرکت' },
    { name: 'reference', type: 'text', label: 'مرجع (شماره سفارش و…)' },
    { name: 'note', type: 'textarea', label: 'یادداشت' },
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
