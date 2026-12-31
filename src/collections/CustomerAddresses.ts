import type { CollectionConfig } from 'payload'

import { allowRoles, hasRole } from '../access/helpers'
import { ADMIN_ROLES } from '../access/roles'

export const CustomerAddresses: CollectionConfig = {
  slug: 'customer-addresses',
  labels: { singular: 'آدرس مشتری', plural: 'آدرس‌های مشتری' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'customer', 'province', 'city', 'isDefault'],
    group: 'فروشگاه',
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
      index: true,
    },
    { name: 'title', type: 'text', label: 'عنوان آدرس', required: true },
    { name: 'province', type: 'text', label: 'استان', required: true },
    { name: 'city', type: 'text', label: 'شهر', required: true },
    { name: 'district', type: 'text', label: 'منطقه' },
    { name: 'address', type: 'textarea', label: 'نشانی', required: true },
    { name: 'postalCode', type: 'text', label: 'کد پستی' },
    { name: 'receiverName', type: 'text', label: 'نام گیرنده' },
    { name: 'receiverPhone', type: 'text', label: 'تلفن گیرنده' },
    { name: 'isDefault', type: 'checkbox', label: 'آدرس پیش‌فرض', defaultValue: false },
    { name: 'isBilling', type: 'checkbox', label: 'آدرس صورتحساب', defaultValue: false },
    { name: 'isShipping', type: 'checkbox', label: 'آدرس ارسال', defaultValue: true },
  ],
}
