import type { CollectionConfig } from 'payload'

import { allowRoles } from '../access/helpers'

export const WebhookDeliveries: CollectionConfig = {
  slug: 'webhook-deliveries',
  labels: { singular: 'تحویل وبهوک', plural: 'تحویل‌های وبهوک' },
  admin: {
    useAsTitle: 'event',
    defaultColumns: ['target', 'event', 'status', 'attempts', 'createdAt'],
    group: 'ارتباطات',
    description: 'رویدادهای تغییر محتوا برای اطلاع‌رسانی به سایت/فروشگاه (revalidate).',
  },
  access: {
    read: allowRoles('super-admin', 'admin', 'support', 'viewer'),
    create: allowRoles('super-admin', 'admin'),
    update: allowRoles('super-admin', 'admin'),
    delete: allowRoles('super-admin'),
  },
  fields: [
    {
      name: 'target',
      type: 'select',
      label: 'مقصد',
      required: true,
      defaultValue: 'site',
      options: [
        { label: 'سایت', value: 'site' },
        { label: 'فروشگاه', value: 'shop' },
        { label: 'سفارشی', value: 'custom' },
      ],
    },
    {
      name: 'event',
      type: 'text',
      label: 'رویداد',
      required: true,
    },
    {
      name: 'tags',
      type: 'json',
      label: 'تگ‌های کش',
    },
    {
      name: 'payload',
      type: 'json',
      label: 'Payload',
    },
    {
      name: 'url',
      type: 'text',
      label: 'URL مقصد',
    },
    {
      name: 'signature',
      type: 'text',
      label: 'امضا',
    },
    {
      name: 'status',
      type: 'select',
      label: 'وضعیت',
      required: true,
      defaultValue: 'pending',
      options: [
        { label: 'در انتظار', value: 'pending' },
        { label: 'تحویل‌شده', value: 'sent' },
        { label: 'ناموفق', value: 'failed' },
        { label: 'مرده (Dead)', value: 'dead' },
        { label: 'رد شده', value: 'skipped' },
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
      defaultValue: 6,
    },
    {
      name: 'nextAttemptAt',
      type: 'date',
      label: 'تلاش بعدی',
      admin: { date: { pickerAppearance: 'dayAndTime' } },
    },
    {
      name: 'deliveredAt',
      type: 'date',
      label: 'زمان تحویل',
      admin: { date: { pickerAppearance: 'dayAndTime' } },
    },
    {
      name: 'lastError',
      type: 'textarea',
      label: 'آخرین خطا',
    },
  ],
}
