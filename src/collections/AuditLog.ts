import type { CollectionConfig } from 'payload'

import { allowRoles } from '../access/helpers'
import { ADMIN_ROLES, FINANCE_ROLES, STAFF_READ_ROLES } from '../access/roles'

export const AuditLog: CollectionConfig = {
  slug: 'audit-log',
  labels: { singular: 'لاگ حسابرسی', plural: 'لاگ حسابرسی' },
  admin: {
    useAsTitle: 'action',
    defaultColumns: ['action', 'collectionSlug', 'docId', 'user', 'createdAt'],
    group: 'سیستم',
    description: 'ثبت تغییرات روی کالکشن‌های حساس (ایجاد/ویرایش/حذف).',
  },
  access: {
    read: allowRoles(...STAFF_READ_ROLES),
    create: allowRoles(...FINANCE_ROLES),
    update: () => false,
    delete: allowRoles(...ADMIN_ROLES),
  },
  fields: [
    { name: 'action', type: 'text', label: 'عملیات', required: true },
    { name: 'collectionSlug', type: 'text', label: 'کالکشن', index: true },
    { name: 'docId', type: 'text', label: 'شناسه سند', index: true },
    { name: 'user', type: 'relationship', relationTo: 'users', label: 'کاربر' },
    { name: 'diff', type: 'json', label: 'تغییرات (JSON)' },
    { name: 'note', type: 'text', label: 'یادداشت' },
  ],
}
