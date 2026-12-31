import type { CollectionConfig } from 'payload'

import { allowRoles } from '../access/helpers'
import { ADMIN_ROLES, STAFF_READ_ROLES } from '../access/roles'

export const Notifications: CollectionConfig = {
  slug: 'notifications',
  labels: { singular: 'اعلان', plural: 'اعلان‌ها' },
  admin: {
    useAsTitle: 'subject',
    defaultColumns: ['channel', 'to', 'subject', 'status', 'createdAt'],
    group: 'سیستم',
    description: 'لاگ ایمیل/پیامک/تلگرام ارسالی مرتبط با سفارش‌ها و رویدادها.',
  },
  access: {
    read: allowRoles(...STAFF_READ_ROLES),
    create: ({ req: { user } }) => Boolean(user),
    update: allowRoles(...ADMIN_ROLES, 'support'),
    delete: allowRoles(...ADMIN_ROLES),
  },
  fields: [
    {
      name: 'channel',
      type: 'select',
      label: 'کانال',
      required: true,
      defaultValue: 'email',
      options: [
        { label: 'ایمیل', value: 'email' },
        { label: 'پیامک', value: 'sms' },
        { label: 'تلگرام', value: 'telegram' },
      ],
    },
    { name: 'to', type: 'text', label: 'گیرنده', required: true },
    { name: 'subject', type: 'text', label: 'موضوع' },
    { name: 'body', type: 'textarea', label: 'متن' },
    { name: 'template', type: 'text', label: 'قالب' },
    { name: 'order', type: 'relationship', relationTo: 'orders', label: 'سفارش مرتبط' },
    { name: 'customer', type: 'relationship', relationTo: 'customers', label: 'مشتری مرتبط' },
    { name: 'providerRef', type: 'text', label: 'شناسه ارائه‌دهنده' },
    {
      name: 'status',
      type: 'select',
      label: 'وضعیت',
      required: true,
      defaultValue: 'queued',
      options: [
        { label: 'در صف', value: 'queued' },
        { label: 'ارسال‌شده', value: 'sent' },
        { label: 'ناموفق', value: 'failed' },
      ],
    },
    { name: 'error', type: 'text', label: 'خطا' },
    { name: 'sentAt', type: 'date', label: 'زمان ارسال' },
  ],
}
