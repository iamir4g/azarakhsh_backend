import type { CollectionConfig } from 'payload'

import { allowRoles, staffOnly } from '../access/helpers'
import { ADMIN_ROLES, COMMERCE_ROLES } from '../access/roles'

export const Coupons: CollectionConfig = {
  slug: 'coupons',
  labels: { singular: 'کوپن تخفیف', plural: 'کوپن‌های تخفیف' },
  admin: {
    useAsTitle: 'code',
    defaultColumns: ['code', 'discountType', 'discountValue', 'isActive', 'expiresAt'],
    group: 'فروشگاه',
  },
  access: {
    read: staffOnly,
    create: allowRoles(...COMMERCE_ROLES),
    update: allowRoles(...COMMERCE_ROLES),
    delete: allowRoles(...ADMIN_ROLES),
  },
  fields: [
    {
      name: 'code',
      type: 'text',
      label: 'کد',
      required: true,
      unique: true,
      index: true,
      hooks: {
        beforeValidate: [
          ({ value }) => (typeof value === 'string' ? value.trim().toUpperCase() : value),
        ],
      },
    },
    { name: 'description', type: 'text', label: 'توضیحات' },
    {
      name: 'discountType',
      type: 'select',
      label: 'نوع تخفیف',
      required: true,
      defaultValue: 'percentage',
      options: [
        { label: 'درصدی', value: 'percentage' },
        { label: 'مبلغ ثابت (ریال)', value: 'fixed' },
      ],
    },
    { name: 'discountValue', type: 'number', label: 'مقدار تخفیف', required: true, min: 0 },
    { name: 'maxDiscountAmount', type: 'number', label: 'سقف تخفیف (ریال)', min: 0 },
    { name: 'minOrderAmount', type: 'number', label: 'حداقل مبلغ سفارش (ریال)', min: 0 },
    { name: 'startsAt', type: 'date', label: 'شروع' },
    { name: 'expiresAt', type: 'date', label: 'پایان' },
    { name: 'usageLimit', type: 'number', label: 'سقف استفاده کل', min: 0 },
    { name: 'usageLimitPerCustomer', type: 'number', label: 'سقف استفاده هر مشتری', min: 0 },
    { name: 'usedCount', type: 'number', label: 'تعداد استفاده‌شده', defaultValue: 0, admin: { readOnly: true } },
    {
      name: 'applicableProducts',
      type: 'relationship',
      relationTo: 'products',
      hasMany: true,
      label: 'محصولات مشمول',
    },
    {
      name: 'applicableCategories',
      type: 'relationship',
      relationTo: 'categories',
      hasMany: true,
      label: 'دسته‌های مشمول',
    },
    {
      name: 'excludedProducts',
      type: 'relationship',
      relationTo: 'products',
      hasMany: true,
      label: 'محصولات مستثنی',
    },
    {
      name: 'customerTypes',
      type: 'select',
      label: 'نوع مشتری',
      hasMany: true,
      options: [
        { label: 'خرده‌فروشی', value: 'retail' },
        { label: 'همکار', value: 'wholesale' },
      ],
    },
    { name: 'firstOrderOnly', type: 'checkbox', label: 'فقط اولین سفارش', defaultValue: false },
    { name: 'isActive', type: 'checkbox', label: 'فعال', defaultValue: true },
  ],
}
