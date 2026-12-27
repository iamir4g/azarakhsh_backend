import { describe, expect, it } from 'vitest'

import { ArticleCategories } from '@/collections/ArticleCategories'
import { Articles } from '@/collections/Articles'
import { Brands } from '@/collections/Brands'
import { Categories } from '@/collections/Categories'
import { ContactSubmissions } from '@/collections/ContactSubmissions'
import { InventoryItems } from '@/collections/InventoryItems'
import { InventoryMovements } from '@/collections/InventoryMovements'
import { Media } from '@/collections/Media'
import { NotificationOutbox } from '@/collections/NotificationOutbox'
import { Prices } from '@/collections/Prices'
import { ProductVariants } from '@/collections/ProductVariants'
import { Products } from '@/collections/Products'
import { Redirects } from '@/collections/Redirects'
import { Tags } from '@/collections/Tags'
import { Users } from '@/collections/Users'
import { WebhookDeliveries } from '@/collections/WebhookDeliveries'
import { SiteSettings } from '@/globals/SiteSettings'
import { ROLES, type Role } from './roles'

/**
 * Access matrix: for every role and every collection operation, the effective
 * access result must match the permissions designed in plan file 02
 * (roles & access). `public` means anonymous visitors are allowed too.
 */

const SA: Role = 'super-admin'
const AD: Role = 'admin'
const ED: Role = 'editor'
const CC: Role = 'content-creator'
const TR: Role = 'translator'
const CM: Role = 'catalog-manager'
const SEO: Role = 'seo-manager'
const CO: Role = 'commerce-manager'
const SU: Role = 'support'
const VI: Role = 'viewer'

const ALL: Role[] = [...ROLES]

type Op = 'read' | 'create' | 'update' | 'delete'

type Rule = {
  /** Anonymous visitors are allowed (possibly with a published-only constraint). */
  public?: boolean
  /** Roles allowed for this operation. */
  roles: Role[]
}

type CollectionCase = {
  name: string
  config: { access?: Partial<Record<Op, unknown>> }
  read: Rule
  create: Rule
  update: Rule
  delete: Rule
}

type AccessArgs = {
  req: { user: unknown }
  id?: string | number
  data?: unknown
}

/** Invoke an access function with a fake `req`. */
function evaluate(
  access: unknown,
  user: unknown,
  extra: Partial<Omit<AccessArgs, 'req'>> = {},
): unknown {
  if (typeof access !== 'function') return false
  return (access as (args: AccessArgs) => unknown)({
    req: { user },
    id: 99,
    ...extra,
  })
}

/** Access is granted unless it explicitly returns a falsy value. */
function isAllowed(result: unknown): boolean {
  return result !== false && result !== null && result !== undefined
}

const staffRead: Rule = { public: false, roles: ALL }
const publicDraftable: Rule = { public: true, roles: ALL }

const cases: CollectionCase[] = [
  {
    name: 'media',
    config: Media,
    read: { public: true, roles: ALL },
    create: { roles: [SA, AD, ED, CC, TR, CM, CO] },
    update: { roles: [SA, AD, ED, CC, TR, CM, CO] },
    delete: { roles: [SA, AD, ED, CM] },
  },
  {
    name: 'users',
    config: Users,
    // adminOrSelf: admins see everyone, any other role only themselves.
    read: { roles: ALL },
    create: { roles: [SA, AD] },
    update: { roles: ALL },
    delete: { roles: [SA, AD] },
  },
  {
    name: 'brands',
    config: Brands,
    read: publicDraftable,
    create: { roles: [SA, AD, ED, CM] },
    update: { roles: [SA, AD, ED, CM, SEO] },
    delete: { roles: [SA, AD] },
  },
  {
    name: 'categories',
    config: Categories,
    read: publicDraftable,
    create: { roles: [SA, AD, ED, CM] },
    update: { roles: [SA, AD, ED, CM, SEO] },
    delete: { roles: [SA, AD] },
  },
  {
    name: 'products',
    config: Products,
    read: publicDraftable,
    create: { roles: [SA, AD, ED, CM] },
    update: { roles: [SA, AD, ED, CM, SEO] },
    delete: { roles: [SA, AD] },
  },
  {
    name: 'product-variants',
    config: ProductVariants,
    read: staffRead,
    create: { roles: [SA, AD, ED, CM, CO] },
    update: { roles: [SA, AD, ED, CM, CO] },
    delete: { roles: [SA, AD] },
  },
  {
    name: 'prices',
    config: Prices,
    read: staffRead,
    create: { roles: [SA, AD, CO] },
    update: { roles: [SA, AD, CO] },
    delete: { roles: [SA, AD, CO] },
  },
  {
    name: 'inventory-items',
    config: InventoryItems,
    read: staffRead,
    create: { roles: [SA, AD, CO] },
    update: { roles: [SA, AD, CO] },
    delete: { roles: [SA, AD] },
  },
  {
    name: 'inventory-movements',
    config: InventoryMovements,
    read: staffRead,
    create: { roles: [SA, AD, CO] },
    // Append-only ledger: no one can update or delete movements.
    update: { roles: [] },
    delete: { roles: [] },
  },
  {
    name: 'articles',
    config: Articles,
    read: publicDraftable,
    create: { roles: [SA, AD, ED, CC, TR] },
    update: { roles: [SA, AD, ED, CC, TR, SEO] },
    delete: { roles: [SA, AD, ED] },
  },
  {
    name: 'article-categories',
    config: ArticleCategories,
    read: publicDraftable,
    create: { roles: [SA, AD, ED, CC, TR] },
    update: { roles: [SA, AD, ED, CC, TR, SEO] },
    delete: { roles: [SA, AD, ED] },
  },
  {
    name: 'tags',
    config: Tags,
    read: publicDraftable,
    create: { roles: [SA, AD, ED, CC, TR] },
    update: { roles: [SA, AD, ED, CC, TR, SEO] },
    delete: { roles: [SA, AD, ED] },
  },
  {
    name: 'contact-submissions',
    config: ContactSubmissions,
    read: staffRead,
    create: { roles: [SA, AD, SU] },
    update: { roles: [SA, AD, SU] },
    delete: { roles: [SA, AD] },
  },
  {
    name: 'notification-outbox',
    config: NotificationOutbox,
    read: { roles: [SA, AD, SU, VI] },
    create: { roles: [SA, AD] },
    update: { roles: [SA, AD] },
    delete: { roles: [SA] },
  },
  {
    name: 'webhook-deliveries',
    config: WebhookDeliveries,
    read: { roles: [SA, AD, SU, VI] },
    create: { roles: [SA, AD] },
    update: { roles: [SA, AD] },
    delete: { roles: [SA] },
  },
  {
    name: 'redirects',
    config: Redirects,
    read: staffRead,
    create: { roles: [SA, AD, ED, SEO] },
    update: { roles: [SA, AD, ED, SEO] },
    delete: { roles: [SA, AD] },
  },
]

const ops: Op[] = ['read', 'create', 'update', 'delete']

describe('access matrix', () => {
  for (const testCase of cases) {
    describe(testCase.name, () => {
      for (const op of ops) {
        const rule = testCase[op]
        const access = testCase.config.access?.[op]

        it(`${op}: anonymous ${rule.public ? 'allowed' : 'denied'}`, () => {
          expect(isAllowed(evaluate(access, null))).toBe(Boolean(rule.public))
        })

        for (const role of ALL) {
          const expected = rule.roles.includes(role)
          it(`${op}: ${role} ${expected ? 'allowed' : 'denied'}`, () => {
            const user = { id: 1, role }
            expect(isAllowed(evaluate(access, user))).toBe(expected)
          })
        }
      }
    })
  }
})

describe('users deletion guard', () => {
  it('blocks self-deletion even for admins', () => {
    const del = Users.access?.delete
    expect(isAllowed(evaluate(del, { id: 1, role: 'admin' }, { id: 1 }))).toBe(false)
    expect(isAllowed(evaluate(del, { id: 1, role: 'admin' }, { id: 2 }))).toBe(true)
  })
})

describe('site settings global', () => {
  it('is publicly readable and only editable by admins', () => {
    const read = SiteSettings.access?.read
    const update = SiteSettings.access?.update
    expect(isAllowed(evaluate(read, null))).toBe(true)
    expect(isAllowed(evaluate(update, { id: 1, role: 'editor' }))).toBe(false)
    expect(isAllowed(evaluate(update, { id: 1, role: 'admin' }))).toBe(true)
    expect(isAllowed(evaluate(update, { id: 1, role: 'super-admin' }))).toBe(true)
  })
})
