import { prisma } from '@/lib/prisma'
import { logger } from '@/lib/logger'

export async function updateCompany(
  companyId: string,
  data: {
    legalName?: string
    vat?: string
    address?: string
    epalLicenseNo?: string
    licenseDocUrl?: string
    country?: string
  },
  actorId: string
) {
  const company = await prisma.company.update({
    where: { id: companyId },
    data,
  })

  await prisma.audit.create({
    data: {
      entity: 'Company',
      entityId: companyId,
      action: 'UPDATE',
      actorId,
      meta: { changes: Object.keys(data) },
    },
  })

  logger.info({ companyId, actorId }, 'Company updated')
  return company
}

export async function verifyCompany(companyId: string, actorId: string) {
  const company = await prisma.company.update({
    where: { id: companyId },
    data: { verified: true },
  })

  await prisma.audit.create({
    data: {
      entity: 'Company',
      entityId: companyId,
      action: 'VERIFY',
      actorId,
      meta: { verified: true },
    },
  })

  logger.info({ companyId, actorId }, 'Company verified')
  return company
}

export async function unverifyCompany(companyId: string, actorId: string) {
  const company = await prisma.company.update({
    where: { id: companyId },
    data: { verified: false },
  })

  await prisma.audit.create({
    data: {
      entity: 'Company',
      entityId: companyId,
      action: 'UNVERIFY',
      actorId,
      meta: { verified: false },
    },
  })

  logger.info({ companyId, actorId }, 'Company verification removed')
  return company
}

export async function getCompanyById(id: string) {
  return await prisma.company.findUnique({
    where: { id },
    include: {
      accounts: true,
      listings: {
        include: {
          _count: {
            select: {
              inquiries: true,
            },
          },
        },
      },
    },
  })
}

export async function getAllCompanies() {
  return await prisma.company.findMany({
    include: {
      accounts: true,
      _count: {
        select: {
          listings: true,
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  })
}

export async function getCompanyStats(companyId: string) {
  const [totalListings, activeListings, totalInquiries, responseStats] = await Promise.all([
    prisma.listing.count({
      where: { companyId },
    }),
    prisma.listing.count({
      where: { companyId, status: 'active' },
    }),
    prisma.inquiry.count({
      where: {
        listing: {
          companyId,
        },
      },
    }),
    prisma.inquiryMessage.findMany({
      where: {
        inquiry: {
          listing: {
            companyId,
          },
        },
        createdAt: {
          gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // Last 30 days
        },
      },
      include: {
        inquiry: {
          select: {
            createdAt: true,
          },
        },
      },
    }),
  ])

  // Calculate response time metrics
  let within24h = 0
  let totalResponses = 0

  for (const message of responseStats) {
    const responseTime = message.createdAt.getTime() - message.inquiry.createdAt.getTime()
    const hoursToRespond = responseTime / (1000 * 60 * 60)

    if (hoursToRespond <= 24) {
      within24h++
    }
    totalResponses++
  }

  const responseRate = totalResponses > 0 ? (within24h / totalResponses) * 100 : 0

  return {
    totalListings,
    activeListings,
    totalInquiries,
    responseRate,
    isTopSeller: responseRate >= 90,
  }
}
