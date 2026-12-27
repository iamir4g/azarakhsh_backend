import type { CollectionConfig } from 'payload'

import { allowRoles } from '../access/helpers'
import {
  COMMERCE_READ_ROLES,
  COMMERCE_ROLES,
  STAFF_READ_ROLES,
} from '../access/roles'
import { CHANNELS, CURRENCIES } from '../lib/constants'
import { enqueueProductRevalidation, resolveVariantProductId } from '../lib/product-events'

export const Prices: CollectionConfig = {
  slug: 'prices',
  labels: { singular: 'قیمت', plural: 'قیمت‌ها' },
  admin: {
    useAsTitle: 'currency',
    defaultColumns: ['variant', 'currency', 'channel', 'amount', 'active'],
    group: 'فروشگاه',
    description:
      'قیمت به‌ازای هر واریانت، ارز و کانال. مبلغ IRR به ریال ذخیره می‌شود.',
  },
  access: {
    read: allowRoles(...new Set([...STAFF_READ_ROLES])),
    create: allowRoles(...COMMERCE_ROLES),
    update: allowRoles(...COMMERCE_ROLES),
    delete: allowRoles('super-admin', 'admin', 'commerce-manager'),
  },
  hooks: {
    afterChange: [
      async ({ doc, req }) => {
        const productId = await resolveVariantProductId(req.payload, doc.variant)
        if (productId) {
          await enqueueProductRevalidation(req.payload, productId, 'price.changed')
        }
        return doc
      },
    ],
  },
  fields: [
    {
      name: 'variant',
      type: 'relationship',
      relationTo: 'product-variants',
      label: 'واریانت',
      required: true,
      index: true,
    },
    {
      name: 'currency',
      type: 'select',
      label: 'ارز',
      required: true,
      defaultValue: 'IRR',
      options: CURRENCIES.map((currency) => ({ label: currency, value: currency })),
    },
    {
      name: 'channel',
      type: 'select',
      label: 'کانال فروش',
      required: true,
      defaultValue: 'shop',
      options: CHANNELS.map((channel) => ({
        label: channel === 'shop' ? 'فروشگاه' : 'سایت معرفی',
        value: channel,
      })),
    },
    {
      name: 'amount',
      type: 'number',
      label: 'مبلغ (واحد پایه ارز)',
      required: true,
      min: 0,
    },
    {
      name: 'compareAtAmount',
      type: 'number',
      label: 'مبلغ قبل از تخفیف',
      min: 0,
    },
    {
      name: 'taxIncluded',
      type: 'checkbox',
      label: 'شامل مالیات',
      defaultValue: false,
    },
    {
      name: 'active',
      type: 'checkbox',
      label: 'فعال',
      defaultValue: true,
    },
  ],
}

export { COMMERCE_READ_ROLES }
