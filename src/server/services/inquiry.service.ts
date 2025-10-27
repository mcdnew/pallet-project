import { prisma } from '@/lib/prisma'
import { logger } from '@/lib/logger'

export async function createInquiry(data: {
  listingId: string
  buyerCompanyId: string
  buyerAccountId: string
  message: string
  qtyRequested: number
  deliveryNeeded: boolean
}) {
  const inquiry = await prisma.inquiry.create({
    data,
    include: {
      listing: {
        include: {
          company: {
            include: {
              accounts: {
                where: { role: 'seller' },
                take: 1,
              },
            },
          },
        },
      },
      buyerAccount: true,
    },
  })

  logger.info({ inquiryId: inquiry.id, listingId: data.listingId }, 'Inquiry created')
  return inquiry
}

export async function addInquiryMessage(inquiryId: string, senderId: string, message: string) {
  const inquiryMessage = await prisma.inquiryMessage.create({
    data: {
      inquiryId,
      senderId,
      message,
    },
  })

  await prisma.inquiry.update({
    where: { id: inquiryId },
    data: { updatedAt: new Date() },
  })

  logger.info({ inquiryId, senderId }, 'Inquiry message added')
  return inquiryMessage
}

export async function getInquiryById(id: string) {
  return await prisma.inquiry.findUnique({
    where: { id },
    include: {
      listing: {
        include: {
          company: true,
        },
      },
      buyerAccount: {
        include: {
          company: true,
        },
      },
      messages: {
        orderBy: { createdAt: 'asc' },
      },
      freightRequests: true,
    },
  })
}

export async function getInquiriesByCompany(companyId: string, role: 'buyer' | 'seller') {
  if (role === 'buyer') {
    return await prisma.inquiry.findMany({
      where: { buyerCompanyId: companyId },
      include: {
        listing: {
          include: {
            company: true,
          },
        },
        messages: {
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
      },
      orderBy: { updatedAt: 'desc' },
    })
  } else {
    return await prisma.inquiry.findMany({
      where: {
        listing: {
          companyId,
        },
      },
      include: {
        listing: true,
        buyerAccount: {
          include: {
            company: true,
          },
        },
        messages: {
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
      },
      orderBy: { updatedAt: 'desc' },
    })
  }
}

export async function closeInquiry(id: string) {
  return await prisma.inquiry.update({
    where: { id },
    data: { status: 'closed' },
  })
}

export async function createFreightRequest(data: {
  inquiryId: string
  fromPostcode: string
  toPostcode: string
  stacks: number
  estWeightKg: number
}) {
  const freightRequest = await prisma.freightRequest.create({
    data,
    include: {
      inquiry: {
        include: {
          listing: true,
        },
      },
    },
  })

  logger.info({ freightRequestId: freightRequest.id, inquiryId: data.inquiryId }, 'Freight request created')
  return freightRequest
}

export async function getFreightRequestsForExport() {
  return await prisma.freightRequest.findMany({
    where: { status: 'new' },
    include: {
      inquiry: {
        include: {
          listing: {
            include: {
              company: true,
            },
          },
          buyerAccount: {
            include: {
              company: true,
            },
          },
        },
      },
    },
    orderBy: { createdAt: 'asc' },
  })
}
