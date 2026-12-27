import { describe, expect, it } from 'vitest'

import { adminOrSelf, allowRoles, publicReadPublished, staffOnly } from './helpers'
import { hasRole, type Role } from './roles'

function call(access: unknown, user: unknown) {
  return (access as (args: { req: { user: unknown } }) => unknown)({ req: { user } })
}

describe('role helpers', () => {
  it('hasRole checks single and multiple roles', () => {
    const user = { id: 1, role: 'editor' as Role }
    expect(hasRole(user, 'editor')).toBe(true)
    expect(hasRole(user, ['admin', 'editor'])).toBe(true)
    expect(hasRole(user, 'viewer')).toBe(false)
    expect(hasRole(null, 'editor')).toBe(false)
    expect(hasRole({ role: 'unknown' }, 'editor')).toBe(false)
  })
})

describe('access helpers', () => {
  it('allowRoles grants listed roles only', () => {
    const access = allowRoles('admin', 'editor')
    expect(call(access, { id: 1, role: 'admin' })).toBe(true)
    expect(call(access, { id: 2, role: 'viewer' })).toBe(false)
    expect(call(access, null)).toBe(false)
  })

  it('publicReadPublished hides drafts from anonymous users only', () => {
    expect(call(publicReadPublished, null)).toEqual({ _status: { equals: 'published' } })
    expect(call(publicReadPublished, { id: 1, role: 'viewer' })).toBe(true)
  })

  it('staffOnly requires any valid staff role', () => {
    expect(call(staffOnly, { id: 1, role: 'viewer' })).toBe(true)
    expect(call(staffOnly, null)).toBe(false)
  })

  it('adminOrSelf lets admins see all and others only themselves', () => {
    expect(call(adminOrSelf, { id: 1, role: 'admin' })).toBe(true)
    expect(call(adminOrSelf, { id: 7, role: 'editor' })).toEqual({ id: { equals: 7 } })
    expect(call(adminOrSelf, null)).toBe(false)
  })
})
