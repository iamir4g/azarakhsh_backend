import type { GlobalConfig } from 'payload'

import { allowRoles } from '../access/helpers'
import { ADMIN_ROLES, STAFF_READ_ROLES } from '../access/roles'

export const ShopSettings: GlobalConfig = {
  slug: 'shop-settings',
  label: 'تنظیمات فروشگاه',
  admin: {
    group: 'فروشگاه',
    description: 'تنظیمات مالی، شمارنده سفارش/فاکتور، درگاه‌ها و قواعد B2B.',
  },
  access: {
    // Only admin can change gateway keys and financial settings.
    read: allowRoles(...STAFF_READ_ROLES),
    update: allowRoles(...ADMIN_ROLES),
  },
  fields: [
    {
      name: 'company',
      type: 'group',
      label: 'اطلاعات شرکت',
      fields: [
        { name: 'legalName', type: 'text', label: 'نام حقوقی' },
        { name: 'brandName', type: 'text', label: 'نام تجاری' },
        { name: 'nationalId', type: 'text', label: 'شناسه ملی' },
        { name: 'economicCode', type: 'text', label: 'کد اقتصادی' },
        { name: 'registrationNumber', type: 'text', label: 'شماره ثبت' },
        { name: 'address', type: 'textarea', label: 'آدرس' },
        { name: 'postalCode', type: 'text', label: 'کد پستی' },
        { name: 'phone', type: 'text', label: 'تلفن' },
        { name: 'email', type: 'text', label: 'ایمیل' },
        { name: 'logo', type: 'upload', relationTo: 'media', label: 'لوگو' },
        { name: 'signature', type: 'upload', relationTo: 'media', label: 'امضا' },
      ],
    },
    {
      name: 'currency',
      type: 'select',
      label: 'ارز',
      defaultValue: 'IRR',
      options: [
        { label: 'ریال ایران (IRR)', value: 'IRR' },
        { label: 'افغانی (AFN)', value: 'AFN' },
        { label: 'دلار (USD)', value: 'USD' },
      ],
    },
    { name: 'displayUnit', type: 'text', label: 'واحد نمایش', defaultValue: 'toman' },
    { name: 'taxRate', type: 'number', label: 'نرخ مالیات (درصد)', defaultValue: 10, min: 0 },
    { name: 'taxIncluded', type: 'checkbox', label: 'قیمت‌ها شامل مالیات هستند', defaultValue: false },
    { name: 'orderNumberPrefix', type: 'text', label: 'پیشوند شماره سفارش', defaultValue: 'AZ' },
    { name: 'orderNumberCounter', type: 'number', label: 'شمارنده سفارش', defaultValue: 0, min: 0 },
    { name: 'orderNumberYear', type: 'number', label: 'سال شمارنده سفارش' },
    { name: 'invoiceNumberPrefix', type: 'text', label: 'پیشوند شماره فاکتور' },
    { name: 'invoiceNumberCounter', type: 'number', label: 'شمارنده فاکتور', defaultValue: 0, min: 0 },
    {
      name: 'paymentGateways',
      type: 'array',
      label: 'درگاه‌های پرداخت',
      fields: [
        { name: 'gateway', type: 'text', label: 'شناسه درگاه', required: true },
        { name: 'title', type: 'text', label: 'عنوان', required: true },
        { name: 'description', type: 'text', label: 'توضیحات' },
        { name: 'isActive', type: 'checkbox', label: 'فعال', defaultValue: false },
        { name: 'order', type: 'number', label: 'ترتیب', defaultValue: 0 },
      ],
    },
    { name: 'minOrderAmount', type: 'number', label: 'حداقل مبلغ سفارش (ریال)', min: 0 },
    { name: 'stockReservationMinutes', type: 'number', label: 'مدت رزرو موجودی (دقیقه)', defaultValue: 30, min: 0 },
    {
      name: 'b2b',
      type: 'group',
      label: 'قواعد B2B',
      fields: [
        { name: 'autoApprove', type: 'checkbox', label: 'تأیید خودکار حساب همکار', defaultValue: false },
        { name: 'minOrderAmount', type: 'number', label: 'حداقل مبلغ سفارش همکار (ریال)', min: 0 },
        { name: 'requireDocuments', type: 'checkbox', label: 'الزام مدارک', defaultValue: true },
      ],
    },
    {
      name: 'notifications',
      type: 'group',
      label: 'قالب پیام‌ها',
      fields: [
        { name: 'orderPaidTemplate', type: 'textarea', label: 'قالب پرداخت سفارش' },
        { name: 'orderShippedTemplate', type: 'textarea', label: 'قالب ارسال سفارش' },
      ],
    },
  ],
}
