import { Role } from '@prisma/client'

export type Permission =
  | 'listing:create'
  | 'listing:edit'
  | 'listing:delete'
  | 'listing:view'
  | 'inquiry:create'
  | 'inquiry:view'
  | 'inquiry:respond'
  | 'company:edit'
  | 'moderation:access'
  | 'moderation:approve'
  | 'moderation:reject'
  | 'admin:access'

const rolePermissions: Record<Role, Permission[]> = {
  [Role.admin]: [
    'listing:create',
    'listing:edit',
    'listing:delete',
    'listing:view',
    'inquiry:create',
    'inquiry:view',
    'inquiry:respond',
    'company:edit',
    'moderation:access',
    'moderation:approve',
    'moderation:reject',
    'admin:access',
  ],
  [Role.seller]: [
    'listing:create',
    'listing:edit',
    'listing:delete',
    'listing:view',
    'inquiry:view',
    'inquiry:respond',
    'company:edit',
  ],
  [Role.buyer]: [
    'listing:view',
    'inquiry:create',
    'inquiry:view',
    'company:edit',
  ],
}

export function hasPermission(role: Role, permission: Permission): boolean {
  return rolePermissions[role]?.includes(permission) || false
}

export function requirePermission(role: Role | undefined, permission: Permission) {
  if (!role || !hasPermission(role, permission)) {
    throw new Error('Unauthorized')
  }
}

export function canEditListing(userRole: Role, userCompanyId: string | null, listingCompanyId: string): boolean {
  if (userRole === Role.admin) return true
  if (userRole === Role.seller && userCompanyId === listingCompanyId) return true
  return false
}

export function canViewInquiry(
  userRole: Role,
  userCompanyId: string | null,
  listingCompanyId: string,
  buyerCompanyId: string
): boolean {
  if (userRole === Role.admin) return true
  if (userCompanyId === listingCompanyId || userCompanyId === buyerCompanyId) return true
  return false
}
