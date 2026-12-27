import type { CollectionConfig } from 'payload'

import { allowRoles } from '../access/helpers'
import { COMMERCE_ROLES, STAFF_READ_ROLES } from '../access/roles'
import { enqueueProductRevalidation, resolveVariantProductId } from '../lib/product-events'

export const InventoryItems: CollectionConfig = {
  slug: 'inventory-items',
  labels: { singular: 'موجودی', plural: 'موجودی‌ها' },
  admin: {
    useAsTitle: 'location',
    defaultColumns: ['variant', 'location', 'quantity', 'reserved', 'updatedAt'],
    group: 'فروشگاه',
  },
  access: {
    read: allowRoles(...STAFF_READ_ROLES),
    create: allowRoles(...COMMERCE_ROLES),
    update: allowRoles(...COMMERCE_ROLES),
    delete: allowRoles('super-admin', 'admin'),
  },
  hooks: {
    afterChange: [
      async ({ doc, req }) => {
        const productId = await resolveVariantProductId(req.payload, doc.variant)
        if (productId) {
          await enqueueProductRevalidation(req.payload, productId, 'inventory.changed')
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
      name: 'location',
      type: 'text',
      label: 'انبار / مکان',
      required: true,
      defaultValue: 'main',
    },
    {
      name: 'quantity',
      type: 'number',
      label: 'موجودی',
      required: true,
      defaultValue: 0,
      min: 0,
    },
    {
      name: 'reserved',
      type: 'number',
      label: 'رزروشده',
      defaultValue: 0,
      min: 0,
    },
    {
      name: 'trackStock',
      type: 'checkbox',
      label: 'پیگیری موجودی',
      defaultValue: true,
    },
    {
      name: 'allowBackorder',
      type: 'checkbox',
      label: 'اجازه فروش پیش‌خرید (Backorder)',
      defaultValue: false,
    },
  ],
}
