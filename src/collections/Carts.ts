import type { CollectionConfig } from 'payload'

import { allowRoles, hasRole } from '../access/helpers'
import { ADMIN_ROLES } from '../access/roles'

export const Carts: CollectionConfig = {
  slug: 'carts',
  labels: { singular: 'سبد خرید', plural: 'سبدهای خرید' },
  admin: {
    useAsTitle: 'id',
    defaultColumns: ['customer', 'grandTotal', 'updatedAt', 'expiresAt'],
    group: 'فروشگاه',
    description: 'یک سبد فعال به‌ازای هر مشتری. بدون سبد مهمان.',
  },
  access: {
    read: ({ req: { user } }) => {
      if (!user) return false
      if (hasRole(user, [...ADMIN_ROLES, 'commerce-manager', 'support'])) return true
      return { customer: { equals: user.id } }
    },
    create: ({ req: { user } }) => Boolean(user),
    update: ({ req: { user } }) => {
      if (!user) return false
      if (hasRole(user, [...ADMIN_ROLES, 'commerce-manager'])) return true
      return { customer: { equals: user.id } }
    },
    delete: allowRoles('super-admin', 'admin', 'commerce-manager'),
  },
  fields: [
    {
      name: 'customer',
      type: 'relationship',
      relationTo: 'customers',
      label: 'مشتری',
      required: true,
      unique: true,
      index: true,
    },
    {
      name: 'items',
      type: 'array',
      label: 'اقلام سبد',
      fields: [
        { name: 'product', type: 'relationship', relationTo: 'products', label: 'محصول' },
        { name: 'variantId', type: 'text', label: 'شناسه واریانت' },
        { name: 'variantSku', type: 'text', label: 'SKU واریانت' },
        { name: 'titleSnapshot', type: 'text', label: 'عنوان محصول' },
        { name: 'variantLabelSnapshot', type: 'text', label: 'برچسب واریانت' },
        { name: 'unitPrice', type: 'number', label: 'قیمت واحد (ریال)', min: 0 },
        { name: 'quantity', type: 'number', label: 'تعداد', required: true, min: 1, defaultValue: 1 },
        { name: 'lineTotal', type: 'number', label: 'جمع ردیف (ریال)', min: 0 },
        { name: 'weightGrams', type: 'number', label: 'وزن (گرم)', min: 0 },
      ],
    },
    { name: 'couponCode', type: 'text', label: 'کد تخفیف' },
    { name: 'shippingMethod', type: 'relationship', relationTo: 'shipping-methods', label: 'روش ارسال' },
    { name: 'shippingCost', type: 'number', label: 'هزینه ارسال (ریال)', min: 0 },
    { name: 'subtotal', type: 'number', label: 'جمع جزء (ریال)', min: 0 },
    { name: 'discountTotal', type: 'number', label: 'تخفیف (ریال)', min: 0 },
    { name: 'taxTotal', type: 'number', label: 'مالیات (ریال)', min: 0 },
    { name: 'grandTotal', type: 'number', label: 'مبلغ نهایی (ریال)', min: 0 },
    { name: 'expiresAt', type: 'date', label: 'انقضا' },
  ],
}
