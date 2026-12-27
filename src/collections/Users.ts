import type { CollectionConfig } from 'payload'

import { adminOrSelf } from '../access'
import { fieldAllowRoles, hasRole } from '../access/helpers'
import { ROLES, roleLabels, SUPER_ADMIN_ROLES } from '../access/roles'

export const Users: CollectionConfig = {
  slug: 'users',
  admin: {
    useAsTitle: 'email',
    defaultColumns: ['name', 'email', 'role', 'active'],
    group: 'مدیریت',
  },
  auth: true,
  access: {
    create: ({ req: { user } }) => hasRole(user, ['super-admin', 'admin']),
    read: adminOrSelf,
    update: adminOrSelf,
    delete: ({ req: { user }, id }) => {
      if (!hasRole(user, ['super-admin', 'admin'])) return false
      return id !== user?.id
    },
    admin: ({ req: { user } }) => hasRole(user, ROLES),
  },
  hooks: {
    beforeChange: [
      async ({ data, operation, req }) => {
        if (operation !== 'create') return data

        // The very first user of the system becomes super-admin.
        const { totalDocs } = await req.payload.count({
          collection: 'users',
          overrideAccess: true,
          req,
        })
        if (totalDocs === 0) {
          data.role = 'super-admin'
          data.active = true
        } else if (!data.role) {
          data.role = 'viewer'
        }
        return data
      },
    ],
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      label: 'نام و نام خانوادگی',
    },
    {
      name: 'role',
      type: 'select',
      label: 'نقش',
      required: true,
      defaultValue: 'viewer',
      options: ROLES.map((role) => ({ label: roleLabels[role], value: role })),
      access: {
        create: fieldAllowRoles('super-admin', 'admin'),
        update: fieldAllowRoles('super-admin'),
      },
      saveToJWT: true,
      admin: {
        description: 'فقط مدیر ارشد می‌تواند نقش کاربران را تغییر دهد.',
      },
    },
    {
      name: 'active',
      type: 'checkbox',
      label: 'فعال',
      defaultValue: true,
      access: {
        update: fieldAllowRoles('super-admin', 'admin'),
      },
    },
    {
      name: 'preferredLocale',
      type: 'select',
      label: 'زبان پیش‌فرض پنل',
      defaultValue: 'fa',
      options: [
        { label: 'فارسی', value: 'fa' },
        { label: 'English', value: 'en' },
        { label: 'العربية', value: 'ar' },
        { label: 'دری', value: 'af' },
      ],
    },
  ],
}
