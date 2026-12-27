import type { CollectionConfig } from 'payload'

import { allowRoles, publicReadPublished } from '../access/helpers'
import {
  ARTICLE_EDIT_ROLES,
  ARTICLE_UPDATE_ROLES,
  PUBLISH_ROLES,
} from '../access/roles'
import type { Locale } from '../lib/constants'
import { channelsField, seoField, slugField, workflowFields } from '../lib/fields'
import { workflowAfterChange, workflowBeforeChange } from '../lib/workflow'

const workflowOptions = {
  collection: 'articles',
  publishRoles: [...PUBLISH_ROLES],
  reviewerRoles: PUBLISH_ROLES,
  requiredPaths: ['title', 'slug', 'excerpt', 'content'],
  publicPath: (slug: string, locale: Locale) => `/${locale}/articles/${slug}`,
  tags: (doc: Record<string, unknown>) => [
    'articles',
    `article:${doc.slug ?? doc.id}`,
    'home',
  ],
}

export const Articles: CollectionConfig = {
  slug: 'articles',
  labels: { singular: 'مقاله', plural: 'مقالات' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug', 'category', 'publishedAt', 'updatedAt'],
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
    beforeChange: [
      workflowBeforeChange(workflowOptions),
      ({ data, operation }) => {
        if (
          data._status === 'published' &&
          !data.publishedAt &&
          (operation === 'create' || !data.publishedAt)
        ) {
          data.publishedAt = new Date().toISOString()
        }
        return data
      },
    ],
    afterChange: [workflowAfterChange(workflowOptions)],
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      label: 'عنوان مقاله',
      localized: true,
      required: true,
    },
    slugField(),
    {
      name: 'excerpt',
      type: 'textarea',
      label: 'خلاصه مقاله',
      localized: true,
      required: true,
      maxLength: 400,
    },
    {
      name: 'content',
      type: 'richText',
      label: 'محتوای مقاله',
      localized: true,
      required: true,
    },
    {
      name: 'cover',
      type: 'upload',
      relationTo: 'media',
      label: 'تصویر کاور',
    },
    {
      name: 'category',
      type: 'relationship',
      relationTo: 'article-categories',
      label: 'دسته مقاله',
    },
    {
      name: 'tags',
      type: 'relationship',
      relationTo: 'tags',
      label: 'تگ‌ها',
      hasMany: true,
    },
    {
      name: 'author',
      type: 'relationship',
      relationTo: 'users',
      label: 'نویسنده',
    },
    {
      name: 'relatedArticles',
      type: 'relationship',
      relationTo: 'articles',
      label: 'مقالات مرتبط',
      hasMany: true,
    },
    channelsField(['site']),
    ...workflowFields(),
    seoField(),
  ],
}
