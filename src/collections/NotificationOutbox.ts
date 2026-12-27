import type { CollectionConfig } from 'payload'

import { allowRoles } from '../access/helpers'
import { ADMIN_ROLES, SUPPORT_ROLES } from '../access/roles'

export const NotificationOutbox: CollectionConfig = {
  slug: 'notification-outbox',
  labels: { singular: 'صف اعلان', plural: 'صف اعلان‌ها' },
  admin: {
    useAsTitle: 'event',
    defaultColumns: ['event', 'channel', 'target', 'status', 'attempts', 'createdAt'],
    group: 'ارتباطات',
    description: 'ردیف‌های ارسال تلگرام/پیامک/ایمیل/وبهوک که توسط worker پردازش می‌شوند.',
  },
  access: {
    read: allowRoles('super-admin', 'admin', 'support', 'viewer'),
    create: allowRoles('super-admin', 'admin'),
    update: allowRoles('super-admin', 'admin'),
    delete: allowRoles('super-admin'),
  },
  fields: [
    {
      name: 'event',
      type: 'text',
      label: 'رویداد',
      required: true,
      index: true,
    },
    {
      name: 'channel',
      type: 'select',
      label: 'کانال',
      required: true,
      options: [
        { label: 'تلگرام', value: 'telegram' },
        { label: 'پیامک', value: 'sms' },
        { label: 'ایمیل', value: 'email' },
        { label: 'وبهوک', value: 'webhook' },
      ],
    },
    {
      name: 'target',
      type: 'text',
      label: 'گیرنده / مقصد',
    },
    {
      name: 'payload',
      type: 'json',
      label: 'داده رویداد',
    },
    {
      name: 'status',
      type: 'select',
      label: 'وضعیت',
      required: true,
      defaultValue: 'pending',
      options: [
        { label: 'در انتظار', value: 'pending' },
        { label: 'ارسال‌شده', value: 'sent' },
        { label: 'ناموفق', value: 'failed' },
        { label: 'مرده (Dead)', value: 'dead' },
        { label: 'رد شده (کانال غیرفعال)', value: 'skipped' },
      ],
      index: true,
    },
    {
      name: 'attempts',
      type: 'number',
      label: 'تعداد تلاش',
      defaultValue: 0,
    },
    {
      name: 'maxAttempts',
      type: 'number',
      label: 'حداکثر تلاش',
      defaultValue: 5,
    },
    {
      name: 'nextAttemptAt',
      type: 'date',
      label: 'تلاش بعدی',
      admin: { date: { pickerAppearance: 'dayAndTime' } },
    },
    {
      name: 'sentAt',
      type: 'date',
      label: 'زمان ارسال',
      admin: { date: { pickerAppearance: 'dayAndTime' } },
    },
    {
      name: 'lastError',
      type: 'textarea',
      label: 'آخرین خطا',
    },
    {
      name: 'dedupeKey',
      type: 'text',
      label: 'کلید یکتا',
      index: true,
    },
  ],
}
