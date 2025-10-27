import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(req: NextRequest) {
  try {
    const [
      totalListings,
      activeListings,
      totalInquiries,
      totalCompanies,
      verifiedCompanies,
      pendingFlags,
    ] = await Promise.all([
      prisma.listing.count(),
      prisma.listing.count({ where: { status: 'active' } }),
      prisma.inquiry.count(),
      prisma.company.count(),
      prisma.company.count({ where: { verified: true } }),
      prisma.complianceFlag.count({ where: { resolved: false } }),
    ])

    return NextResponse.json({
      listings: {
        total: totalListings,
        active: activeListings,
      },
      inquiries: {
        total: totalInquiries,
      },
      companies: {
        total: totalCompanies,
        verified: verifiedCompanies,
      },
      compliance: {
        pendingFlags,
      },
      timestamp: new Date().toISOString(),
    })
  } catch (error: any) {
    return NextResponse.json({ error: 'Failed to get metrics' }, { status: 500 })
  }
}
