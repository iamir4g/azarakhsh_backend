import type { GlobalConfig } from 'payload'

import { allowRoles } from '../access/helpers'
import { SETTINGS_ROLES } from '../access/roles'

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'تنظیمات سایت',
  admin: {
    group: 'مدیریت',
  },
  access: {
    read: () => true,
    update: allowRoles(...SETTINGS_ROLES),
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'هویت شرکت',
          fields: [
            { name: 'companyName', type: 'text', label: 'نام شرکت', localized: true, required: true },
            { name: 'legalName', type: 'text', label: 'نام حقوقی', localized: true },
            { name: 'tagline', type: 'text', label: 'شعار', localized: true },
            { name: 'description', type: 'textarea', label: 'توضیح کوتاه', localized: true },
            { name: 'logo', type: 'upload', relationTo: 'media', label: 'لوگو' },
          ],
        },
        {
          label: 'تماس و آدرس',
          fields: [
            { name: 'address', type: 'textarea', label: 'آدرس', localized: true },
            {
              name: 'phones',
              type: 'array',
              label: 'تلفن‌ها',
              localized: true,
              fields: [
                { name: 'label', type: 'text', label: 'عنوان' },
                { name: 'number', type: 'text', label: 'شماره', required: true },
              ],
            },
            {
              name: 'emails',
              type: 'array',
              label: 'ایمیل‌ها',
              localized: true,
              fields: [
                { name: 'label', type: 'text', label: 'عنوان' },
                { name: 'address', type: 'email', label: 'ایمیل', required: true },
              ],
            },
            {
              name: 'socials',
              type: 'array',
              label: 'شبکه‌های اجتماعی',
              fields: [
                { name: 'platform', type: 'text', label: 'پلتفرم', required: true },
                { name: 'url', type: 'text', label: 'لینک', required: true },
              ],
            },
          ],
        },
        {
          label: 'Geo و بازارها',
          fields: [
            {
              name: 'geo',
              type: 'group',
              label: 'موقعیت جغرافیایی',
              fields: [
                { name: 'lat', type: 'number', label: 'عرض جغرافیایی' },
                { name: 'lng', type: 'number', label: 'طول جغرافیایی' },
                { name: 'country', type: 'text', label: 'کشور (کد ISO)', defaultValue: 'IR' },
                { name: 'region', type: 'text', label: 'استان/منطقه' },
                { name: 'city', type: 'text', label: 'شهر' },
              ],
            },
            {
              name: 'areaServed',
              type: 'array',
              label: 'کشورهای هدف (areaServed)',
              localized: true,
              fields: [
                { name: 'code', type: 'text', label: 'کد کشور (مثال: IR, AF, SA)', required: true },
                { name: 'name', type: 'text', label: 'نام کشور' },
              ],
            },
          ],
        },
        {
          label: 'فروشگاه و سئو',
          fields: [
            { name: 'storeUrl', type: 'text', label: 'آدرس فروشگاه' },
            { name: 'storeCtaLabel', type: 'text', label: 'متن دکمه فروشگاه', localized: true },
            {
              name: 'defaultSeo',
              type: 'group',
              label: 'سئوی پیش‌فرض',
              fields: [
                { name: 'title', type: 'text', label: 'عنوان پیش‌فرض', localized: true },
                { name: 'description', type: 'textarea', label: 'توضیح پیش‌فرض', localized: true },
                { name: 'ogImage', type: 'upload', relationTo: 'media', label: 'تصویر OG پیش‌فرض' },
              ],
            },
          ],
        },
      ],
    },
  ],
}
