import type { Field } from 'payload'

import { CHANNELS, WORKFLOW_STATUSES } from './constants'

export const slugField = (): Field => ({
  name: 'slug',
  type: 'text',
  label: 'اسلاگ (URL)',
  localized: true,
  required: true,
  index: true,
  admin: {
    position: 'sidebar',
    description: 'فقط حروف کوچک انگلیسی، عدد و خط تیره. مثال: distribution-transformer',
  },
  validate: (value: unknown) => {
    if (typeof value !== 'string' || value.length === 0) return 'اسلاگ الزامی است'
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)) {
      return 'اسلاگ باید فقط شامل حروف کوچک انگلیسی، عدد و خط تیره باشد'
    }
    return true
  },
})

export const channelsField = (defaultChannels: string[] = ['site']): Field => ({
  name: 'channels',
  type: 'select',
  label: 'کانال‌های نمایش',
  hasMany: true,
  required: true,
  defaultValue: defaultChannels,
  options: CHANNELS.map((channel) => ({
    label: channel === 'shop' ? 'فروشگاه' : 'سایت معرفی',
    value: channel,
  })),
  admin: {
    position: 'sidebar',
  },
})

export const seoField = (): Field => ({
  name: 'seo',
  type: 'group',
  label: 'سئو',
  admin: {
    description: 'در صورت خالی بودن، از عنوان و خلاصه محتوا استفاده می‌شود.',
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      label: 'عنوان سئو',
      localized: true,
    },
    {
      name: 'description',
      type: 'textarea',
      label: 'توضیحات متا',
      localized: true,
      maxLength: 320,
    },
    {
      name: 'ogImage',
      type: 'upload',
      relationTo: 'media',
      label: 'تصویر اشتراک‌گذاری (OG)',
    },
    {
      name: 'noIndex',
      type: 'checkbox',
      label: 'عدم ایندکس (noindex)',
      defaultValue: false,
    },
  ],
})

export const workflowFields = (): Field[] => [
  {
    name: 'reviewStatus',
    type: 'select',
    label: 'وضعیت گردش کار',
    defaultValue: 'draft',
    options: [
      { label: 'پیش‌نویس', value: WORKFLOW_STATUSES[0] },
      { label: 'در انتظار بازبینی', value: WORKFLOW_STATUSES[1] },
      { label: 'تأییدشده', value: WORKFLOW_STATUSES[2] },
    ],
    index: true,
    admin: {
      position: 'sidebar',
    },
  },
  {
    name: 'submittedBy',
    type: 'relationship',
    relationTo: 'users',
    label: 'ارسال‌کننده برای بازبینی',
    admin: { position: 'sidebar', readOnly: true },
    access: { update: () => false },
  },
  {
    name: 'submittedAt',
    type: 'date',
    label: 'تاریخ ارسال برای بازبینی',
    admin: { position: 'sidebar', readOnly: true, date: { pickerAppearance: 'dayAndTime' } },
    access: { update: () => false },
  },
  {
    name: 'reviewedBy',
    type: 'relationship',
    relationTo: 'users',
    label: 'بازبین',
    admin: { position: 'sidebar', readOnly: true },
    access: { update: () => false },
  },
  {
    name: 'reviewedAt',
    type: 'date',
    label: 'تاریخ بازبینی',
    admin: { position: 'sidebar', readOnly: true, date: { pickerAppearance: 'dayAndTime' } },
    access: { update: () => false },
  },
  {
    name: 'publishedBy',
    type: 'relationship',
    relationTo: 'users',
    label: 'منتشرکننده',
    admin: { position: 'sidebar', readOnly: true },
    access: { update: () => false },
  },
  {
    name: 'publishedAt',
    type: 'date',
    label: 'تاریخ انتشار',
    admin: { position: 'sidebar', readOnly: true, date: { pickerAppearance: 'dayAndTime' } },
    access: { update: () => false },
  },
]

export const workflowSidebarFields = (): Field => ({
  name: '_status',
  type: 'select',
  label: 'وضعیت انتشار',
  defaultValue: 'draft',
  options: [
    { label: 'پیش‌نویس', value: 'draft' },
    { label: 'منتشرشده', value: 'published' },
  ],
  admin: { position: 'sidebar' },
})
