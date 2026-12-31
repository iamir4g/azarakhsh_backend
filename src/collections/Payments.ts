import type { CollectionConfig } from 'payload'

import { allowRoles, hasRole } from '../access/helpers'
import { ADMIN_ROLES, FINANCE_ROLES, STAFF_READ_ROLES } from '../access/roles'

export const Payments: CollectionConfig = {
  slug: 'payments',
  labels: { singular: 'پرداخت', plural: 'پرداخت‌ها' },
  admin: {
    useAsTitle: 'authority',
    defaultColumns: ['order', 'gateway', 'amount', 'status', 'createdAt'],
    group: 'فروشگاه',
    description: 'تراکنش درگاه پرداخت. کارت PAN کامل هرگز ذخیره نمی‌شود.',
  },
  access: {
    read: ({ req: { user } }) => {
      if (!user) return false
      if (hasRole(user, STAFF_READ_ROLES)) return true
      return { customer: { equals: user.id } }
    },
    create: ({ req: { user } }) => Boolean(user),
    update: allowRoles(...FINANCE_ROLES),
    delete: () => false,
  },
  fields: [
    { name: 'order', type: 'relationship', relationTo: 'orders', label: 'سفارش', index: true },
    { name: 'customer', type: 'relationship', relationTo: 'customers', label: 'مشتری' },
    {
      name: 'gateway',
      type: 'select',
      label: 'درگاه',
      required: true,
      options: [
        { label: 'سامان (SEP)', value: 'saman' },
        { label: 'پاسارگاد (PEP)', value: 'pasargad' },
        { label: 'اسنپ‌پی', value: 'snapppay' },
        { label: 'ترب‌پی', value: 'torobpay' },
        { label: 'پی‌پینگ', value: 'payping' },
        { label: 'دستی', value: 'manual' },
      ],
    },
    { name: 'amount', type: 'number', label: 'مبلغ (ریال)', required: true, min: 0 },
    { name: 'currency', type: 'text', label: 'ارز', defaultValue: 'IRR' },
    { name: 'authority', type: 'text', label: 'شناسه تراکنش درگاه', index: true },
    { name: 'refId', type: 'text', label: 'شماره پیگیری (refId)' },
    { name: 'rrn', type: 'text', label: 'RRN' },
    { name: 'traceNo', type: 'text', label: 'شماره رسید (traceNo)' },
    { name: 'cardPan', type: 'text', label: 'شماره کارت (ماسک‌شده)' },
    {
      name: 'status',
      type: 'select',
      label: 'وضعیت',
      required: true,
      defaultValue: 'initiated',
      options: [
        { label: 'ایجادشده', value: 'initiated' },
        { label: 'ریدایرکت‌شده', value: 'redirected' },
        { label: 'تأییدشده', value: 'verified' },
        { label: 'ناموفق', value: 'failed' },
        { label: 'لغوشده', value: 'cancelled' },
        { label: 'برگشت‌خورده', value: 'reversed' },
        { label: 'مرجوع‌شده', value: 'refunded' },
      ],
    },
    { name: 'requestPayload', type: 'json', label: 'درخواست (JSON)' },
    { name: 'verifyPayload', type: 'json', label: 'تأیید (JSON)' },
    { name: 'callbackPayload', type: 'json', label: 'کالبک (JSON)' },
    { name: 'errorCode', type: 'text', label: 'کد خطا' },
    { name: 'errorMessage', type: 'text', label: 'پیام خطا' },
    { name: 'verifiedAt', type: 'date', label: 'زمان تأیید' },
    { name: 'reversedAt', type: 'date', label: 'زمان برگشت' },
    { name: 'idempotencyKey', type: 'text', label: 'کلید idempotency', unique: true, index: true },
  ],
}
