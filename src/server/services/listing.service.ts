import { prisma } from '@/lib/prisma'
import { logger } from '@/lib/logger'
import { Prisma } from '@prisma/client'

export async function createListing(data: Prisma.ListingCreateInput, actorId: string) {
  // Get postcode coordinates if available
  if (data.pickupPostcode) {
    const postcode = await prisma.postcode.findFirst({
      where: {
        code: data.pickupPostcode,
      },
    })

    if (postcode) {
      data.pickupLat = postcode.lat
      data.pickupLon = postcode.lon
    }
  }

  const listing = await prisma.listing.create({
    data: {
      ...data,
      status: 'draft',
    },
  })

  await prisma.audit.create({
    data: {
      entity: 'Listing',
      entityId: listing.id,
      action: 'CREATE',
      actorId,
      meta: { status: listing.status },
    },
  })

  logger.info({ listingId: listing.id, actorId }, 'Listing created')
  return listing
}

export async function updateListing(id: string, data: Prisma.ListingUpdateInput, actorId: string) {
  const listing = await prisma.listing.update({
    where: { id },
    data,
  })

  await prisma.audit.create({
    data: {
      entity: 'Listing',
      entityId: id,
      action: 'UPDATE',
      actorId,
      meta: { changes: Object.keys(data) },
    },
  })

  logger.info({ listingId: id, actorId }, 'Listing updated')
  return listing
}

export async function deleteListing(id: string, actorId: string) {
  await prisma.listing.delete({
    where: { id },
  })

  await prisma.audit.create({
    data: {
      entity: 'Listing',
      entityId: id,
      action: 'DELETE',
      actorId,
    },
  })

  logger.info({ listingId: id, actorId }, 'Listing deleted')
}

export async function publishListing(id: string, actorId: string) {
  const listing = await prisma.listing.update({
    where: { id },
    data: { status: 'pending' },
  })

  await prisma.audit.create({
    data: {
      entity: 'Listing',
      entityId: id,
      action: 'PUBLISH',
      actorId,
      meta: { status: 'pending' },
    },
  })

  logger.info({ listingId: id, actorId }, 'Listing published for review')
  return listing
}

export async function approveListing(id: string, actorId: string) {
  const listing = await prisma.listing.update({
    where: { id },
    data: { status: 'active' },
  })

  await prisma.audit.create({
    data: {
      entity: 'Listing',
      entityId: id,
      action: 'APPROVE',
      actorId,
      meta: { status: 'active' },
    },
  })

  logger.info({ listingId: id, actorId }, 'Listing approved')
  return listing
}

export async function rejectListing(id: string, reason: string, actorId: string) {
  const listing = await prisma.listing.update({
    where: { id },
    data: { status: 'rejected' },
  })

  await prisma.audit.create({
    data: {
      entity: 'Listing',
      entityId: id,
      action: 'REJECT',
      actorId,
      meta: { status: 'rejected', reason },
    },
  })

  logger.info({ listingId: id, actorId, reason }, 'Listing rejected')
  return listing
}

export async function getListingsByCompany(companyId: string) {
  return await prisma.listing.findMany({
    where: { companyId },
    include: {
      photos: true,
      complianceFlags: {
        where: { resolved: false },
      },
      _count: {
        select: {
          inquiries: true,
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  })
}

export async function getPendingListings() {
  return await prisma.listing.findMany({
    where: { status: 'pending' },
    include: {
      company: true,
      photos: true,
      complianceFlags: {
        where: { resolved: false },
      },
    },
    orderBy: { createdAt: 'asc' },
  })
}
