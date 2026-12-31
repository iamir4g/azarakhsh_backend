export const ROLES = [
  'super-admin',
  'admin',
  'editor',
  'content-creator',
  'translator',
  'catalog-manager',
  'seo-manager',
  'commerce-manager',
  'warehouse',
  'accountant',
  'support',
  'viewer',
] as const

export type Role = (typeof ROLES)[number]

export const roleLabels: Record<Role, string> = {
  'super-admin': 'مدیر ارشد (Super Admin)',
  admin: 'مدیر (Admin)',
  editor: 'سردبیر (Editor)',
  'content-creator': 'تولیدکننده محتوا',
  translator: 'مترجم',
  'catalog-manager': 'مدیر کاتالوگ',
  'seo-manager': 'مدیر سئو',
  'commerce-manager': 'مدیر فروشگاه/بازرگانی',
  warehouse: 'انباردار',
  accountant: 'حسابدار',
  support: 'پشتیبانی و پیام‌ها',
  viewer: 'فقط مشاهده',
}

export const ALL_ROLES: Role[] = [...ROLES]

/** Roles that can see the admin panel at all. */
export const ADMIN_PANEL_ROLES: Role[] = ALL_ROLES

export const SUPER_ADMIN_ROLES: Role[] = ['super-admin']
export const ADMIN_ROLES: Role[] = ['super-admin', 'admin']
export const SETTINGS_ROLES: Role[] = ['super-admin', 'admin']
export const PUBLISH_ROLES: Role[] = ['super-admin', 'admin', 'editor']

/** Content collections (articles, article categories, tags). */
export const ARTICLE_EDIT_ROLES: Role[] = [
  'super-admin',
  'admin',
  'editor',
  'content-creator',
  'translator',
]
export const ARTICLE_UPDATE_ROLES: Role[] = [...ARTICLE_EDIT_ROLES, 'seo-manager']

/** Catalog collections (brands, categories, products, variants, media). */
export const CATALOG_MANAGE_ROLES: Role[] = [
  'super-admin',
  'admin',
  'editor',
  'catalog-manager',
]
export const CATALOG_UPDATE_ROLES: Role[] = [...CATALOG_MANAGE_ROLES, 'seo-manager']

/** Commerce collections (prices, inventory). */
export const COMMERCE_ROLES: Role[] = ['super-admin', 'admin', 'commerce-manager']
export const COMMERCE_READ_ROLES: Role[] = [...COMMERCE_ROLES, 'catalog-manager', 'viewer']

/** Contact inbox and notification operations. */
export const SUPPORT_ROLES: Role[] = ['super-admin', 'admin', 'support']

/** Shop management (orders, coupons, shipping, catalog pricing). */
export const SHOP_MANAGER_ROLES: Role[] = [...COMMERCE_ROLES]

/** Warehouse: inventory and shipment handling. */
export const WAREHOUSE_ROLES: Role[] = ['super-admin', 'admin', 'warehouse']

/** Accounting: invoices, payments, financial reports, cost price. */
export const ACCOUNTANT_ROLES: Role[] = ['super-admin', 'admin', 'accountant']

/** Finance read access (admin + accountant). */
export const FINANCE_ROLES: Role[] = ['super-admin', 'admin', 'accountant']

/** Read-only access to customer/order data for support and staff. */
export const SHOP_SUPPORT_READ_ROLES: Role[] = ['super-admin', 'admin', 'support']

/** Any signed-in staff can read all admin data unless noted otherwise. */
export const STAFF_READ_ROLES: Role[] = ALL_ROLES

export type AuthUser = {
  id: string | number
  email?: string | null
  role?: Role | null
  collection?: string
}

export function getUserRole(user: unknown): Role | null {
  if (!user || typeof user !== 'object') return null
  const role = (user as AuthUser).role
  return typeof role === 'string' && (ROLES as readonly string[]).includes(role)
    ? (role as Role)
    : null
}

export function hasRole(user: unknown, roles: Role | readonly Role[]): boolean {
  const role = getUserRole(user)
  if (!role) return false
  const list = Array.isArray(roles) ? roles : [roles]
  return list.includes(role)
}
