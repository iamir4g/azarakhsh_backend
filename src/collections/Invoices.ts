import type { CollectionConfig } from 'payload'

import { allowRoles, hasRole } from '../access/helpers'
import { ADMIN_ROLES, FINANCE_ROLES, STAFF_READ_ROLES } from '../access/roles'

export const Invoices: CollectionConfig = {
  slug: 'invoices',
  labels: { singular: 'فاکتور', plural: 'فاکتورها' },
  admin: {
    useAsTitle: 'invoiceNumber',
    defaultColumns: ['invoiceNumber', 'order', 'invoiceType', 'status', 'grandTotal', 'issueDate'],
    group: 'فروشگاه',
    description: 'فاکتور رسمی / صورتحساب الکترونیکی (سامانه مؤدیان).',
  },
  access: {
    read: ({ req: { user } }) => {
      if (!user) return false
      if (hasRole(user, STAFF_READ_ROLES)) return true
      return { customer: { equals: user.id } }
    },
    create: allowRoles(...FINANCE_ROLES),
    update: allowRoles(...FINANCE_ROLES),
    delete: () => false,
  },
  fields: [
    { name: 'invoiceNumber', type: 'text', label: 'شماره فاکتور', required: true, unique: true, index: true },
    {
      name: 'invoiceType',
      type: 'select',
      label: 'نوع فاکتور',
      required: true,
      defaultValue: 'normal',
      options: [
        { label: 'عادی', value: 'normal' },
        { label: 'مرجوعی', value: 'return' },
        { label: 'اصلاحی', value: 'corrective' },
      ],
    },
    { name: 'order', type: 'relationship', relationTo: 'orders', label: 'سفارش', index: true },
    { name: 'customer', type: 'relationship', relationTo: 'customers', label: 'مشتری' },
    { name: 'issueDate', type: 'date', label: 'تاریخ صدور' },
    { name: 'issueTime', type: 'text', label: 'ساعت صدور' },
    {
      name: 'seller',
      type: 'group',
      label: 'فروشنده',
      fields: [
        { name: 'legalName', type: 'text', label: 'نام حقوقی' },
        { name: 'nationalId', type: 'text', label: 'شناسه ملی' },
        { name: 'economicCode', type: 'text', label: 'کد اقتصادی' },
        { name: 'registrationNumber', type: 'text', label: 'شماره ثبت' },
        { name: 'address', type: 'textarea', label: 'آدرس' },
        { name: 'postalCode', type: 'text', label: 'کد پستی' },
        { name: 'phone', type: 'text', label: 'تلفن' },
      ],
    },
    {
      name: 'buyer',
      type: 'group',
      label: 'خریدار',
      fields: [
        {
          name: 'buyerType',
          type: 'select',
          label: 'نوع خریدار',
          defaultValue: 'natural',
          options: [
            { label: 'حقیقی', value: 'natural' },
            { label: 'حقوقی', value: 'legal' },
          ],
        },
        { name: 'name', type: 'text', label: 'نام' },
        { name: 'nationalId', type: 'text', label: 'کد/شناسه ملی' },
        { name: 'economicCode', type: 'text', label: 'کد اقتصادی' },
        { name: 'registrationNumber', type: 'text', label: 'شماره ثبت' },
        { name: 'address', type: 'textarea', label: 'آدرس' },
        { name: 'postalCode', type: 'text', label: 'کد پستی' },
        { name: 'phone', type: 'text', label: 'تلفن' },
        { name: 'email', type: 'text', label: 'ایمیل' },
      ],
    },
    {
      name: 'items',
      type: 'array',
      label: 'ردیف‌های فاکتور',
      fields: [
        { name: 'rowNo', type: 'number', label: 'ردیف', min: 1 },
        { name: 'productCode', type: 'text', label: 'کد کالا (SKU)' },
        { name: 'description', type: 'text', label: 'شرح' },
        { name: 'unit', type: 'text', label: 'واحد' },
        { name: 'quantity', type: 'number', label: 'تعداد', min: 0 },
        { name: 'unitPrice', type: 'number', label: 'قیمت واحد (ریال)', min: 0 },
        { name: 'discount', type: 'number', label: 'تخفیف (ریال)', min: 0 },
        { name: 'taxRate', type: 'number', label: 'نرخ مالیات', min: 0 },
        { name: 'taxAmount', type: 'number', label: 'مبلغ مالیات (ریال)', min: 0 },
        { name: 'lineTotal', type: 'number', label: 'جمع ردیف (ریال)', min: 0 },
      ],
    },
    {
      name: 'totals',
      type: 'group',
      label: 'جمع‌ها (ریال)',
      fields: [
        { name: 'subtotal', type: 'number', min: 0 },
        { name: 'discount', type: 'number', min: 0 },
        { name: 'taxableAmount', type: 'number', min: 0 },
        { name: 'taxTotal', type: 'number', min: 0 },
        { name: 'grandTotal', type: 'number', min: 0 },
        { name: 'paidAmount', type: 'number', min: 0 },
      ],
    },
    { name: 'taxRate', type: 'number', label: 'نرخ مالیات (درصد)', defaultValue: 10, min: 0 },
    {
      name: 'paymentInfo',
      type: 'group',
      label: 'اطلاعات پرداخت',
      fields: [
        { name: 'method', type: 'text', label: 'روش' },
        { name: 'paidAt', type: 'date', label: 'زمان پرداخت' },
        { name: 'refId', type: 'text', label: 'شماره پیگیری' },
        { name: 'traceNo', type: 'text', label: 'شماره رسید' },
      ],
    },
    {
      name: 'electronicInvoice',
      type: 'group',
      label: 'صورتحساب الکترونیکی (مؤدیان)',
      fields: [
        {
          name: 'status',
          type: 'select',
          label: 'وضعیت ارسال',
          defaultValue: 'not_sent',
          options: [
            { label: 'ارسال‌نشده', value: 'not_sent' },
            { label: 'در صف', value: 'queued' },
            { label: 'ارسال‌شده', value: 'sent' },
            { label: 'پذیرفته‌شده', value: 'accepted' },
            { label: 'ردشده', value: 'rejected' },
            { label: 'لغوشده', value: 'cancelled' },
          ],
        },
        { name: 'uid', type: 'text', label: 'شناسه یکتای صورتحساب' },
        { name: 'taxId', type: 'text', label: 'شماره منحصربه‌فرد مالیاتی' },
        { name: 'sentAt', type: 'date', label: 'زمان ارسال' },
        { name: 'responsePayload', type: 'json', label: 'پاسخ (JSON)' },
        { name: 'errorMessage', type: 'text', label: 'پیام خطا' },
      ],
    },
    { name: 'pdf', type: 'upload', relationTo: 'media', label: 'فایل PDF' },
    {
      name: 'status',
      type: 'select',
      label: 'وضعیت فاکتور',
      required: true,
      defaultValue: 'draft',
      options: [
        { label: 'پیش‌نویس', value: 'draft' },
        { label: 'صادرشده', value: 'issued' },
        { label: 'لغوشده', value: 'cancelled' },
        { label: 'باطل‌شده', value: 'voided' },
      ],
    },
  ],
}
