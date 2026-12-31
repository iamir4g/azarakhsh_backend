import type { CollectionConfig } from 'payload'

import { allowRoles, hasRole } from '../access/helpers'
import {
  ADMIN_ROLES,
  COMMERCE_ROLES,
  FINANCE_ROLES,
  WAREHOUSE_ROLES,
  type Role,
} from '../access/roles'

const staffRead: Role[] = [
  ...new Set<Role>([...ADMIN_ROLES, 'commerce-manager', 'warehouse', 'accountant', 'support']),
]
const staffUpdate: Role[] = [...new Set<Role>([...COMMERCE_ROLES, ...WAREHOUSE_ROLES, ...FINANCE_ROLES])]

export const Orders: CollectionConfig = {
  slug: 'orders',
  labels: { singular: 'سفارش', plural: 'سفارش‌ها' },
  admin: {
    useAsTitle: 'orderNumber',
    defaultColumns: ['orderNumber', 'customer', 'status', 'paymentStatus', 'grandTotal', 'createdAt'],
    group: 'فروشگاه',
    description: 'سفارش با snapshot کامل اقلام/آدرس؛ قیمت‌ها پس از ثبت تغییر نمی‌کنند.',
  },
  access: {
    read: ({ req: { user } }) => {
      if (!user) return false
      if (hasRole(user, staffRead)) return true
      return { customer: { equals: user.id } }
    },
    create: ({ req: { user } }) => Boolean(user),
    update: allowRoles(...staffUpdate),
    delete: () => false,
  },
  fields: [
    { name: 'orderNumber', type: 'text', label: 'شماره سفارش', required: true, unique: true, index: true },
    {
      name: 'customer',
      type: 'relationship',
      relationTo: 'customers',
      label: 'مشتری',
      required: true,
      index: true,
    },
    {
      name: 'customerType',
      type: 'select',
      label: 'نوع مشتری (snapshot)',
      required: true,
      defaultValue: 'retail',
      options: [
        { label: 'خرده‌فروشی', value: 'retail' },
        { label: 'همکار', value: 'wholesale' },
      ],
    },
    {
      name: 'items',
      type: 'array',
      label: 'اقلام سفارش',
      fields: [
        { name: 'product', type: 'relationship', relationTo: 'products', label: 'محصول' },
        { name: 'variantId', type: 'text', label: 'شناسه واریانت' },
        { name: 'sku', type: 'text', label: 'SKU' },
        { name: 'title', type: 'text', label: 'عنوان محصول' },
        { name: 'variantLabel', type: 'text', label: 'برچسب واریانت' },
        { name: 'unit', type: 'text', label: 'واحد' },
        { name: 'unitPrice', type: 'number', label: 'قیمت واحد (ریال)', min: 0, required: true },
        { name: 'quantity', type: 'number', label: 'تعداد', min: 1, required: true },
        { name: 'lineTotal', type: 'number', label: 'جمع ردیف (ریال)', min: 0 },
        { name: 'discountShare', type: 'number', label: 'سهم تخفیف (ریال)', min: 0 },
        { name: 'taxShare', type: 'number', label: 'سهم مالیات (ریال)', min: 0 },
        { name: 'weightGrams', type: 'number', label: 'وزن (گرم)', min: 0 },
      ],
    },
    {
      name: 'amounts',
      type: 'group',
      label: 'مبالغ (ریال)',
      fields: [
        { name: 'subtotal', type: 'number', min: 0 },
        { name: 'discountTotal', type: 'number', min: 0 },
        { name: 'shippingCost', type: 'number', min: 0 },
        { name: 'taxRate', type: 'number', defaultValue: 10, min: 0 },
        { name: 'taxTotal', type: 'number', min: 0 },
        { name: 'grandTotal', type: 'number', min: 0 },
        { name: 'paidTotal', type: 'number', min: 0 },
        { name: 'refundedTotal', type: 'number', min: 0 },
      ],
    },
    {
      name: 'shippingAddress',
      type: 'group',
      label: 'آدرس ارسال (snapshot)',
      fields: [
        { name: 'title', type: 'text' },
        { name: 'province', type: 'text' },
        { name: 'city', type: 'text' },
        { name: 'district', type: 'text' },
        { name: 'address', type: 'textarea' },
        { name: 'postalCode', type: 'text' },
        { name: 'receiverName', type: 'text' },
        { name: 'receiverPhone', type: 'text' },
      ],
    },
    {
      name: 'billingAddress',
      type: 'group',
      label: 'آدرس صورتحساب (snapshot)',
      fields: [
        { name: 'title', type: 'text' },
        { name: 'province', type: 'text' },
        { name: 'city', type: 'text' },
        { name: 'address', type: 'textarea' },
        { name: 'postalCode', type: 'text' },
      ],
    },
    {
      name: 'shippingMethod',
      type: 'group',
      label: 'روش ارسال (snapshot)',
      fields: [
        { name: 'methodId', type: 'text' },
        { name: 'code', type: 'text' },
        { name: 'name', type: 'text' },
        { name: 'cost', type: 'number', min: 0 },
      ],
    },
    { name: 'coupon', type: 'relationship', relationTo: 'coupons', label: 'کوپن' },
    { name: 'couponCodeSnapshot', type: 'text', label: 'کد کوپن (snapshot)' },
    {
      name: 'paymentMethod',
      type: 'select',
      label: 'روش پرداخت',
      defaultValue: 'online',
      options: [
        { label: 'آنلاین', value: 'online' },
        { label: 'کارت به کارت', value: 'bank_transfer' },
        { label: 'پرداخت در محل', value: 'cash_on_delivery' },
        { label: 'نسیه/اعتبار', value: 'credit' },
      ],
    },
    {
      name: 'status',
      type: 'select',
      label: 'وضعیت سفارش',
      required: true,
      defaultValue: 'draft',
      index: true,
      options: [
        { label: 'پیش‌نویس', value: 'draft' },
        { label: 'در انتظار پرداخت', value: 'pending_payment' },
        { label: 'پرداخت‌شده', value: 'paid' },
        { label: 'در حال پردازش', value: 'processing' },
        { label: 'آماده ارسال', value: 'ready_to_ship' },
        { label: 'ارسال‌شده', value: 'shipped' },
        { label: 'تحویل‌شده', value: 'delivered' },
        { label: 'لغوشده', value: 'cancelled' },
        { label: 'مرجوع‌شده', value: 'refunded' },
        { label: 'ناموفق', value: 'failed' },
      ],
    },
    {
      name: 'paymentStatus',
      type: 'select',
      label: 'وضعیت پرداخت',
      required: true,
      defaultValue: 'unpaid',
      options: [
        { label: 'پرداخت‌نشده', value: 'unpaid' },
        { label: 'پرداخت‌شده', value: 'paid' },
        { label: 'پرداخت جزئی', value: 'partially_paid' },
        { label: 'مرجوع‌شده', value: 'refunded' },
      ],
    },
    { name: 'invoiceRequested', type: 'checkbox', label: 'درخواست فاکتور رسمی', defaultValue: false },
    { name: 'invoice', type: 'relationship', relationTo: 'invoices', label: 'فاکتور' },
    { name: 'customerNote', type: 'textarea', label: 'یادداشت مشتری' },
    { name: 'adminNote', type: 'textarea', label: 'یادداشت ادمین' },
    { name: 'trackingCode', type: 'text', label: 'کد رهگیری' },
    { name: 'shippedAt', type: 'date', label: 'زمان ارسال' },
    { name: 'deliveredAt', type: 'date', label: 'زمان تحویل' },
    { name: 'cancelledAt', type: 'date', label: 'زمان لغو' },
    { name: 'cancelReason', type: 'textarea', label: 'علت لغو' },
    { name: 'stockReserved', type: 'checkbox', label: 'موجودی رزرو شده', defaultValue: false },
    { name: 'stockDeducted', type: 'checkbox', label: 'موجودی کسر شده', defaultValue: false },
    {
      name: 'events',
      type: 'array',
      label: 'تاریخچه وضعیت',
      fields: [
        { name: 'status', type: 'text', label: 'وضعیت', required: true },
        { name: 'at', type: 'date', label: 'زمان' },
        { name: 'byUser', type: 'relationship', relationTo: 'users', label: 'توسط' },
        { name: 'note', type: 'text', label: 'یادداشت' },
      ],
    },
  ],
}
