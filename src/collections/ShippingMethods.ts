import type { CollectionConfig } from 'payload'

import { allowRoles, staffOnly } from '../access/helpers'
import { ADMIN_ROLES, COMMERCE_ROLES } from '../access/roles'

export const ShippingMethods: CollectionConfig = {
  slug: 'shipping-methods',
  labels: { singular: 'روش ارسال', plural: 'روش‌های ارسال' },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'code', 'zone', 'calcType', 'isActive', 'order'],
    group: 'فروشگاه',
    description: 'روش ارسال با شرایط اعمال و نحوه محاسبه هزینه (شبیه ووکامرس).',
  },
  access: {
    read: staffOnly,
    create: allowRoles(...COMMERCE_ROLES),
    update: allowRoles(...COMMERCE_ROLES),
    delete: allowRoles(...ADMIN_ROLES),
  },
  fields: [
    { name: 'name', type: 'text', label: 'نام روش', localized: true, required: true },
    { name: 'code', type: 'text', label: 'کد', required: true, unique: true, index: true },
    {
      name: 'zone',
      type: 'relationship',
      relationTo: 'shipping-zones',
      label: 'منطقه',
      required: true,
    },
    { name: 'isActive', type: 'checkbox', label: 'فعال', defaultValue: true },
    { name: 'order', type: 'number', label: 'ترتیب نمایش', defaultValue: 0 },
    // ---- شرایط اعمال ----
    { name: 'minOrderAmount', type: 'number', label: 'حداقل مبلغ سفارش (ریال)', min: 0 },
    { name: 'maxOrderAmount', type: 'number', label: 'حداکثر مبلغ سفارش (ریال)', min: 0 },
    { name: 'minWeightGrams', type: 'number', label: 'حداقل وزن (گرم)', min: 0 },
    { name: 'maxWeightGrams', type: 'number', label: 'حداکثر وزن (گرم)', min: 0 },
    {
      name: 'customerTypes',
      type: 'select',
      label: 'نوع مشتری',
      hasMany: true,
      options: [
        { label: 'خرده‌فروشی', value: 'retail' },
        { label: 'همکار', value: 'wholesale' },
      ],
    },
    {
      name: 'allowedCategories',
      type: 'relationship',
      relationTo: 'categories',
      hasMany: true,
      label: 'دسته‌های مجاز',
    },
    {
      name: 'excludedCategories',
      type: 'relationship',
      relationTo: 'categories',
      hasMany: true,
      label: 'دسته‌های مستثنی',
    },
    { name: 'requiresPostalCode', type: 'checkbox', label: 'کد پستی الزامی', defaultValue: false },
    // ---- نحوه محاسبه ----
    {
      name: 'calcType',
      type: 'select',
      label: 'نوع محاسبه',
      required: true,
      defaultValue: 'flat',
      options: [
        { label: 'مبلغ ثابت', value: 'flat' },
        { label: 'پله‌ای وزنی', value: 'weight_tiers' },
        { label: 'درصدی', value: 'percentage' },
        { label: 'رایگان', value: 'free' },
        { label: 'به‌ازای هر قلم', value: 'per_item' },
      ],
    },
    { name: 'flatCost', type: 'number', label: 'هزینه ثابت (ریال)', min: 0 },
    {
      name: 'weightTiers',
      type: 'array',
      label: 'پله‌های وزنی',
      fields: [
        { name: 'fromGrams', type: 'number', label: 'از (گرم)', min: 0, required: true },
        { name: 'toGrams', type: 'number', label: 'تا (گرم)', min: 0, required: true },
        { name: 'cost', type: 'number', label: 'هزینه (ریال)', min: 0, required: true },
      ],
    },
    { name: 'percentage', type: 'number', label: 'درصد از جمع سفارش', min: 0 },
    { name: 'minCost', type: 'number', label: 'کف هزینه (ریال)', min: 0 },
    { name: 'maxCost', type: 'number', label: 'سقف هزینه (ریال)', min: 0 },
    { name: 'freeOverAmount', type: 'number', label: 'رایگان بالای مبلغ (ریال)', min: 0 },
    { name: 'extraPerKgGrams', type: 'number', label: 'هزینه هر کیلوگرم اضافه (ریال)', min: 0 },
    { name: 'estimatedDaysMin', type: 'number', label: 'حداقل زمان تحویل (روز)', min: 0 },
    { name: 'estimatedDaysMax', type: 'number', label: 'حداکثر زمان تحویل (روز)', min: 0 },
    { name: 'codAllowed', type: 'checkbox', label: 'پرداخت در محل مجاز', defaultValue: false },
  ],
}
