import { prisma } from '@/lib/prisma'
import { Grade, Condition, ISPM15 } from '@prisma/client'
import { calculateDistance } from '@/lib/utils'
import { logger } from '@/lib/logger'

export interface SearchFilters {
  country?: string
  postcode?: string
  radiusKm?: number
  grade?: Grade
  condition?: Condition
  ispm15?: ISPM15
  minQty?: number
  maxPrice?: number
  deliveryOffered?: boolean
  page?: number
  limit?: number
}

export async function searchListings(filters: SearchFilters) {
  const {
    country,
    postcode,
    radiusKm = 100,
    grade,
    condition,
    ispm15,
    minQty,
    maxPrice,
    deliveryOffered,
    page = 1,
    limit = 20,
  } = filters

  const startTime = Date.now()

  let searchOrigin: { lat: number; lon: number } | null = null

  // If postcode search, get coordinates
  if (country && postcode) {
    const postcodeData = await prisma.postcode.findFirst({
      where: {
        country,
        code: postcode,
      },
    })

    if (postcodeData) {
      searchOrigin = { lat: postcodeData.lat, lon: postcodeData.lon }
    }
  }

  // Build where clause
  const where: any = {
    status: 'active',
  }

  if (grade) where.grade = grade
  if (condition) where.condition = condition
  if (ispm15) where.ispm15 = ispm15
  if (minQty) where.qtyAvailable = { gte: minQty }
  if (maxPrice) where.pricePerUnit = { lte: maxPrice }
  if (deliveryOffered !== undefined) where.deliveryOffered = deliveryOffered

  // First, get all matching listings
  let listings = await prisma.listing.findMany({
    where,
    include: {
      company: {
        select: {
          legalName: true,
          verified: true,
          epalLicenseNo: true,
        },
      },
      photos: {
        select: {
          angle: true,
          url: true,
        },
      },
      complianceFlags: {
        where: { resolved: false },
        select: {
          type: true,
          severity: true,
          message: true,
        },
      },
      _count: {
        select: {
          inquiries: true,
        },
      },
    },
    orderBy: {
      createdAt: 'desc',
    },
  })

  // If geo search, filter by radius
  if (searchOrigin && country) {
    listings = listings.filter((listing) => {
      if (!listing.pickupLat || !listing.pickupLon) return false

      const distance = calculateDistance(
        searchOrigin!.lat,
        searchOrigin!.lon,
        listing.pickupLat,
        listing.pickupLon
      )

      return distance <= radiusKm
    })
  } else if (country) {
    // Filter by country only if no radius search
    const countryPostcodes = await prisma.postcode.findMany({
      where: { country },
      select: { code: true },
    })

    const countryCodes = new Set(countryPostcodes.map((p) => p.code))
    listings = listings.filter((listing) => countryCodes.has(listing.pickupPostcode))
  }

  // Pagination
  const total = listings.length
  const skip = (page - 1) * limit
  const paginatedListings = listings.slice(skip, skip + limit)

  const duration = Date.now() - startTime

  logger.info(
    {
      filters,
      total,
      duration,
      page,
      limit,
    },
    'Listing search completed'
  )

  return {
    listings: paginatedListings,
    pagination: {
      total,
      page,
      limit,
      pages: Math.ceil(total / limit),
    },
    searchOrigin,
    duration,
  }
}

export async function getListingById(id: string) {
  return await prisma.listing.findUnique({
    where: { id },
    include: {
      company: true,
      photos: {
        orderBy: { uploadedAt: 'asc' },
      },
      complianceFlags: {
        where: { resolved: false },
      },
      inquiries: {
        include: {
          buyerAccount: {
            select: {
              name: true,
              email: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      },
    },
  })
}

export async function getNearbyPostcodes(country: string, postcode: string, radiusKm: number) {
  const origin = await prisma.postcode.findFirst({
    where: { country, code: postcode },
  })

  if (!origin) return []

  const allPostcodes = await prisma.postcode.findMany({
    where: { country },
  })

  return allPostcodes
    .map((p) => ({
      ...p,
      distance: calculateDistance(origin.lat, origin.lon, p.lat, p.lon),
    }))
    .filter((p) => p.distance <= radiusKm)
    .sort((a, b) => a.distance - b.distance)
}
