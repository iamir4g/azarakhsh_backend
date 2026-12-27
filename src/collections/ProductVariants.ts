import type { CollectionConfig } from 'payload'

import { allowRoles } from '../access/helpers'
import {
  CATALOG_MANAGE_ROLES,
  COMMERCE_READ_ROLES,
  COMMERCE_ROLES,
  STAFF_READ_ROLES,
} from '../access/roles'
import { enqueueProductRevalidation } from '../lib/product-events'

const manageRoles = [...new Set([...CATALOG_MANAGE_ROLES, ...COMMERCE_ROLES])]

export const ProductVariants: CollectionConfig = {
  slug: 'product-variants',
  labels: { singular: 'واریانت محصول', plural: 'واریانت‌های محصول' },
  admin: {
    useAsTitle: 'sku',
    defaultColumns: ['sku', 'product', 'title', 'status', 'updatedAt'],
    group: 'فروشگاه',
    description: 'هر محصول می‌تواند چند واریانت (توان، سایز، رنگ…) با SKU یکتا داشته باشد.',
  },
  access: {
    read: allowRoles(...new Set([...STAFF_READ_ROLES])),
    create: allowRoles(...manageRoles),
    update: allowRoles(...manageRoles),
    delete: allowRoles('super-admin', 'admin'),
  },
  hooks: {
    afterChange: [
      async ({ doc, req, operation }) => {
        if (operation === 'update' || operation === 'create') {
          const productId =
            typeof doc.product === 'object' ? doc.product?.id : doc.product
          if (productId) {
            await enqueueProductRevalidation(req.payload, productId, 'variant.changed')
          }
        }
        return doc
      },
    ],
  },
  fields: [
    {
      name: 'product',
      type: 'relationship',
      relationTo: 'products',
      label: 'محصول',
      required: true,
      index: true,
    },
    {
      name: 'sku',
      type: 'text',
      label: 'SKU',
      required: true,
      unique: true,
      index: true,
    },
    {
      name: 'title',
      type: 'text',
      label: 'عنوان واریانت',
      localized: true,
      required: true,
    },
    {
      name: 'options',
      type: 'array',
      label: 'گزینه‌ها',
      fields: [
        { name: 'name', type: 'text', label: 'نام گزینه', required: true },
        { name: 'value', type: 'text', label: 'مقدار', required: true },
      ],
    },
    {
      name: 'barcode',
      type: 'text',
      label: 'بارکد',
    },
    {
      name: 'weight',
      type: 'number',
      label: 'وزن (گرم)',
      min: 0,
    },
    {
      name: 'dimensions',
      type: 'group',
      label: 'ابعاد (سانتی‌متر)',
      fields: [
        { name: 'length', type: 'number', min: 0 },
        { name: 'width', type: 'number', min: 0 },
        { name: 'height', type: 'number', min: 0 },
      ],
    },
    {
      name: 'status',
      type: 'select',
      label: 'وضعیت',
      required: true,
      defaultValue: 'active',
      options: [
        { label: 'فعال', value: 'active' },
        { label: 'بایگانی', value: 'archived' },
      ],
    },
  ],
}

export { COMMERCE_READ_ROLES }
