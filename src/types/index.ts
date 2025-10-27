import { Role, Company } from '@prisma/client'

declare module 'next-auth' {
  interface Session {
    user: {
      id: string
      email: string
      name?: string
      role: Role
      companyId?: string | null
      company?: Company | null
    }
  }

  interface User {
    id: string
    role: Role
    companyId?: string | null
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    role?: Role
    companyId?: string | null
  }
}

export interface SearchParams {
  country?: string
  postcode?: string
  radiusKm?: number
  grade?: string
  condition?: string
  ispm15?: string
  minQty?: number
  maxPrice?: number
  deliveryOffered?: boolean
  page?: number
  limit?: number
}

export interface ListingWithDetails {
  id: string
  company: {
    legalName: string
    verified: boolean
    epalLicenseNo?: string | null
  }
  photos: Array<{
    angle: string
    url: string
  }>
  complianceFlags: Array<{
    type: string
    severity: string
    message: string
  }>
  _count: {
    inquiries: number
  }
}

export interface ComplianceRule {
  check: (listing: any, photos: any[]) => boolean
  createFlag: (listingId: string) => {
    listingId: string
    type: string
    severity: string
    message: string
  }
}
