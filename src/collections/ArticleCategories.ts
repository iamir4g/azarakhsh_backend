import type { CollectionConfig } from 'payload'

import { allowRoles, publicReadPublished } from '../access/helpers'
import {
  ARTICLE_EDIT_ROLES,
  ARTICLE_UPDATE_ROLES,
  PUBLISH_ROLES,
} from '../access/roles'
import { seoField, slugField, workflowFields } from '../lib/fields'
import { workflowAfterChange, workflowBeforeChange } from '../lib/workflow'

const workflowOptions = {
  collection: 'article-categories',
  publishRoles: [...PUBLISH_ROLES],
  reviewerRoles: PUBLISH_ROLES,
  requiredPaths: ['name', 'slug'],
  tags: (doc: Record<string, unknown>) => [
    'article-categories',
    `article-category:${doc.slug ?? doc.id}`,
    'articles',
  ],
}

export const ArticleCategories: CollectionConfig = {
  slug: 'article-categories',
  labels: { singular: 'دسته مقاله', plural: 'دسته‌های مقاله' },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'slug', 'order'],
    group: 'محتوا',
  },
  versions: { drafts: true },
  access: {
    read: publicReadPublished,
    create: allowRoles(...ARTICLE_EDIT_ROLES),
    update: allowRoles(...ARTICLE_UPDATE_ROLES),
    delete: allowRoles('super-admin', 'admin', 'editor'),
  },
  hooks: {
    beforeChange: [workflowBeforeChange(workflowOptions)],
    afterChange: [workflowAfterChange(workflowOptions)],
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      label: 'نام دسته',
      localized: true,
      required: true,
    },
    slugField(),
    {
      name: 'description',
      type: 'textarea',
      label: 'توضیح',
      localized: true,
    },
    {
      name: 'order',
      type: 'number',
      label: 'ترتیب نمایش',
      defaultValue: 0,
      admin: { position: 'sidebar' },
    },
    ...workflowFields(),
    seoField(),
  ],
}
