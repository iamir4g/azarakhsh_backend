import type { CollectionConfig } from 'payload'

import { adminOrSelf, allowRoles, hasRole } from '../access/helpers'
import { ADMIN_ROLES } from '../access/roles'

const STAFF_CUSTOMER_READ = [
  ...ADMIN_ROLES,
  'commerce-manager',
  'accountant',
  'support',
] as const

export const Customers: CollectionConfig = {
  slug: 'customers',
  labels: { singular: 'مشتری', plural: 'مشتریان' },
  auth: true,
  admin: {
    useAsTitle: 'phone',
    defaultColumns: ['phone', 'firstName', 'lastName', 'customerType', 'b2bStatus', 'isActive'],
    group: 'فروشگاه',
    description: 'کاربران فروشگاه (جدا از کاربران ادمین). ورود با موبایل در فاز ۲ فعال می‌شود.',
  },
  access: {
    read: ({ req: { user } }) => {
      if (!user) return false
      if (hasRole(user, STAFF_CUSTOMER_READ)) return true
      return { id: { equals: user.id } }
    },
    create: allowRoles('super-admin', 'admin', 'commerce-manager', 'support'),
    update: adminOrSelf,
    delete: allowRoles('super-admin', 'admin'),
  },
  fields: [
    {
      name: 'phone',
      type: 'text',
      label: 'موبایل',
      required: true,
      unique: true,
      index: true,
    },
    {
      name: 'firstName',
      type: 'text',
      label: 'نام',
    },
    {
      name: 'lastName',
      type: 'text',
      label: 'نام خانوادگی',
    },
    {
      name: 'customerType',
      type: 'select',
      label: 'نوع مشتری',
      required: true,
      defaultValue: 'retail',
      options: [
        { label: 'خرده‌فروشی (B2C)', value: 'retail' },
        { label: 'همکار (B2B)', value: 'wholesale' },
      ],
    },
    {
      name: 'companyName',
      type: 'text',
      label: 'نام شرکت',
    },
    { name: 'nationalId', type: 'text', label: 'کد ملی / شناسه ملی' },
    { name: 'economicCode', type: 'text', label: 'کد اقتصادی' },
    { name: 'registrationNumber', type: 'text', label: 'شماره ثبت' },
    {
      name: 'b2bStatus',
      type: 'select',
      label: 'وضعیت حساب همکار',
      defaultValue: 'none',
      options: [
        { label: 'بدون درخواست', value: 'none' },
        { label: 'در انتظار بررسی', value: 'pending' },
        { label: 'تأییدشده', value: 'approved' },
        { label: 'ردشده', value: 'rejected' },
      ],
      admin: { description: 'فقط مشتری تأییدشده قیمت همکار را می‌بیند.' },
    },
    {
      name: 'b2bDocuments',
      type: 'array',
      label: 'مدارک همکاری',
      fields: [
        { name: 'title', type: 'text', label: 'عنوان مدرک', required: true },
        { name: 'file', type: 'upload', relationTo: 'media', label: 'فایل' },
      ],
    },
    { name: 'creditLimit', type: 'number', label: 'سقف اعتبار خرید نسیه (ریال)', min: 0 },
    { name: 'isActive', type: 'checkbox', label: 'فعال', defaultValue: true },
    { name: 'emailVerified', type: 'checkbox', label: 'ایمیل تأییدشده', defaultValue: false },
    { name: 'phoneVerified', type: 'checkbox', label: 'موبایل تأییدشده', defaultValue: false },
    { name: 'lastLoginAt', type: 'date', label: 'آخرین ورود' },
  ],
}
