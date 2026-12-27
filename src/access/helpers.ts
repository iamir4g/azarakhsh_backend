import type { Access, FieldAccess } from 'payload'

import { hasRole, type Role, STAFF_READ_ROLES } from './roles'

/** Allow access to the given roles. */
export const allowRoles =
  (...roles: Role[]): Access =>
  ({ req: { user } }) =>
    hasRole(user, roles)

export const allowStaff: Access = ({ req: { user } }) => hasRole(user, STAFF_READ_ROLES)

/** Field-level: only the given roles may read/write the field. */
export const fieldAllowRoles =
  (...roles: Role[]): FieldAccess =>
  ({ req: { user } }) =>
    hasRole(user, roles)

/** Anyone (including anonymous) can read. */
export const publicRead: Access = () => true

/**
 * Anonymous users only see published documents (Payload drafts `_status`).
 * Any signed-in staff member sees everything.
 */
export const publicReadPublished: Access = ({ req: { user } }) => {
  if (!user) {
    return {
      _status: {
        equals: 'published',
      },
    }
  }
  return true
}

/** Logged-in staff only (any role). */
export const staffOnly: Access = ({ req: { user } }) => hasRole(user, STAFF_READ_ROLES)

/** Self or super-admin / admin. */
export const adminOrSelf: Access = ({ req: { user } }) => {
  if (!user) return false
  if (hasRole(user, ['super-admin', 'admin'])) return true
  return {
    id: {
      equals: user.id,
    },
  }
}

export { hasRole, getUserRole } from './roles'
export type { Role } from './roles'
