import type { CollectionConfig } from 'payload'

import { allowRoles } from '../access/helpers'
import { ALL_ROLES, hasRole, SUPPORT_ROLES } from '../access/roles'
import { LOCALES } from '../lib/constants'
import { enqueueContactNotifications } from '../lib/notifications'

export const ContactSubmissions: CollectionConfig = {
  slug: 'contact-submissions',
  labels: { singular: 'پیام تماس', plural: 'پیام‌های تماس' },
  admin: {
    useAsTitle: 'subject',
    defaultColumns: ['name', 'subject', 'status', 'locale', 'createdAt'],
    group: 'ارتباطات',
    description: 'پیام‌های ثبت‌شده از فرم تماس سایت',
  },
  endpoints: [
    {
      path: '/:id/resend',
      method: 'post',
      handler: async (req) => {
        if (!req.user || !hasRole(req.user, SUPPORT_ROLES)) {
          return Response.json({ error: 'FORBIDDEN', message: 'دسترسی مجاز نیست.' }, { status: 403 })
        }
        const rawId = req.routeParams?.id
        const id = typeof rawId === 'string' || typeof rawId === 'number' ? rawId : null
        if (!id) {
          return Response.json({ error: 'VALIDATION_ERROR', message: 'شناسه پیام مشخص نیست.' }, { status: 422 })
        }
        try {
          const doc = await req.payload.findByID({
            collection: 'contact-submissions',
            id,
            depth: 0,
            overrideAccess: true,
          })
          const queued = await enqueueContactNotifications(req.payload, doc as never, {
            suffix: `resend-${Date.now()}`,
          })
          return Response.json({ queued })
        } catch (error) {
          req.payload.logger.error({ err: error, id }, 'Failed to resend contact notifications')
          return Response.json({ error: 'INTERNAL', message: 'ساخت ردیف‌های اعلان ناموفق بود.' }, { status: 500 })
        }
      },
    },
  ],
  access: {
    create: allowRoles(...SUPPORT_ROLES),
    read: allowRoles(...ALL_ROLES),
    update: allowRoles(...SUPPORT_ROLES),
    delete: allowRoles('super-admin', 'admin'),
  },
  hooks: {
    afterChange: [
      async ({ doc, operation, req }) => {
        if (operation === 'create') {
          try {
            await enqueueContactNotifications(req.payload, doc as never)
          } catch (error) {
            req.payload.logger.error({ err: error }, 'Failed to enqueue contact notifications')
          }
        }
        return doc
      },
    ],
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      label: 'نام',
      required: true,
    },
    {
      name: 'phone',
      type: 'text',
      label: 'تلفن',
    },
    {
      name: 'email',
      type: 'email',
      label: 'ایمیل',
    },
    {
      name: 'subject',
      type: 'text',
      label: 'موضوع',
    },
    {
      name: 'message',
      type: 'textarea',
      label: 'پیام',
      required: true,
    },
    {
      name: 'locale',
      type: 'select',
      label: 'زبان فرم',
      options: LOCALES.map((locale) => ({ label: locale, value: locale })),
      defaultValue: 'fa',
    },
    {
      name: 'country',
      type: 'text',
      label: 'کشور',
    },
    {
      name: 'city',
      type: 'text',
      label: 'شهر',
    },
    {
      name: 'sourcePage',
      type: 'text',
      label: 'صفحه مبدأ',
    },
    {
      name: 'utm',
      type: 'json',
      label: 'UTM',
    },
    {
      name: 'status',
      type: 'select',
      label: 'وضعیت',
      required: true,
      defaultValue: 'new',
      options: [
        { label: 'جدید', value: 'new' },
        { label: 'در حال پیگیری', value: 'in_progress' },
        { label: 'بسته‌شده', value: 'closed' },
      ],
      admin: { position: 'sidebar' },
      index: true,
    },
    {
      name: 'priority',
      type: 'select',
      label: 'اولویت',
      defaultValue: 'normal',
      options: [
        { label: 'کم', value: 'low' },
        { label: 'عادی', value: 'normal' },
        { label: 'زیاد', value: 'high' },
      ],
      admin: { position: 'sidebar' },
    },
    {
      name: 'assignedTo',
      type: 'relationship',
      relationTo: 'users',
      label: 'مسئول پیگیری',
      admin: { position: 'sidebar' },
    },
    {
      name: 'notes',
      type: 'array',
      label: 'یادداشت‌های پیگیری',
      fields: [
        { name: 'text', type: 'textarea', label: 'متن', required: true },
        { name: 'author', type: 'relationship', relationTo: 'users', label: 'نویسنده' },
        {
          name: 'createdAt',
          type: 'date',
          label: 'زمان',
          defaultValue: () => new Date().toISOString(),
        },
      ],
    },
    {
      type: 'ui',
      name: 'resendNotification',
      admin: {
        components: {
          Field: '/components/admin/ResendNotification#ResendNotification',
        },
      },
    },
    {
      name: 'spamScore',
      type: 'number',
      label: 'امتیاز اسپم',
      defaultValue: 0,
      admin: { position: 'sidebar', readOnly: true },
    },
    {
      name: 'meta',
      type: 'json',
      label: 'اطلاعات فنی',
      admin: { readOnly: true },
    },
  ],
}
