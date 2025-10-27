import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { createListingSchema } from '@/lib/validation'
import { createListing, getListingsByCompany, publishListing } from '@/server/services/listing.service'
import { hasPermission } from '@/lib/rbac'
import { logger } from '@/lib/logger'
import { complianceQueue } from '@/server/workers/queue'

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    if (!session.user.companyId) {
      return NextResponse.json({ listings: [] })
    }

    const listings = await getListingsByCompany(session.user.companyId)

    return NextResponse.json({ listings })
  } catch (error: any) {
    logger.error({ error }, 'Failed to get listings')
    return NextResponse.json({ error: 'Failed to get listings' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user || !hasPermission(session.user.role, 'listing:create')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    if (!session.user.companyId) {
      return NextResponse.json({ error: 'No company associated' }, { status: 400 })
    }

    const body = await req.json()
    const validated = createListingSchema.parse(body)

    const listing = await createListing(
      {
        ...validated,
        company: {
          connect: { id: session.user.companyId },
        },
      },
      session.user.id
    )

    // Queue compliance evaluation
    await complianceQueue.add('evaluate', { listingId: listing.id })

    // Auto-publish if admin
    if (session.user.role === 'admin') {
      await publishListing(listing.id, session.user.id)
    }

    return NextResponse.json({ listing }, { status: 201 })
  } catch (error: any) {
    logger.error({ error }, 'Failed to create listing')
    return NextResponse.json({ error: error.message || 'Failed to create listing' }, { status: 500 })
  }
}
