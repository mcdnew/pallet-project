import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { createInquirySchema } from '@/lib/validation'
import { createInquiry, getInquiriesByCompany } from '@/server/services/inquiry.service'
import { hasPermission } from '@/lib/rbac'
import { logger } from '@/lib/logger'
import { emailQueue } from '@/server/workers/queue'

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user || !session.user.companyId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const role = session.user.role === 'seller' ? 'seller' : 'buyer'
    const inquiries = await getInquiriesByCompany(session.user.companyId, role)

    return NextResponse.json({ inquiries })
  } catch (error: any) {
    logger.error({ error }, 'Failed to get inquiries')
    return NextResponse.json({ error: 'Failed to get inquiries' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user || !hasPermission(session.user.role, 'inquiry:create')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    if (!session.user.companyId) {
      return NextResponse.json({ error: 'No company associated' }, { status: 400 })
    }

    const body = await req.json()
    const validated = createInquirySchema.parse(body)

    const inquiry = await createInquiry({
      ...validated,
      buyerCompanyId: session.user.companyId,
      buyerAccountId: session.user.id,
    })

    // Send notification to seller
    if (inquiry.listing.company.accounts.length > 0) {
      const sellerEmail = inquiry.listing.company.accounts[0].email

      await emailQueue.add('notify', {
        type: 'inquiry',
        to: sellerEmail,
        buyerName: session.user.name || session.user.email,
        listingTitle: inquiry.listing.title || `${inquiry.listing.grade} ${inquiry.listing.condition} EUR1`,
        message: validated.message,
        inquiryId: inquiry.id,
      })
    }

    return NextResponse.json({ inquiry }, { status: 201 })
  } catch (error: any) {
    logger.error({ error }, 'Failed to create inquiry')
    return NextResponse.json({ error: error.message || 'Failed to create inquiry' }, { status: 500 })
  }
}
