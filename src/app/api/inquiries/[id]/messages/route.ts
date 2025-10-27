import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { createInquiryMessageSchema } from '@/lib/validation'
import { addInquiryMessage, getInquiryById } from '@/server/services/inquiry.service'
import { canViewInquiry } from '@/lib/rbac'
import { logger } from '@/lib/logger'
import { emailQueue } from '@/server/workers/queue'

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const inquiry = await getInquiryById(params.id)

    if (!inquiry) {
      return NextResponse.json({ error: 'Inquiry not found' }, { status: 404 })
    }

    // Check permissions
    if (
      !canViewInquiry(
        session.user.role,
        session.user.companyId,
        inquiry.listing.companyId,
        inquiry.buyerCompanyId
      )
    ) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    const body = await req.json()
    const validated = createInquiryMessageSchema.parse(body)

    const message = await addInquiryMessage(params.id, session.user.id, validated.message)

    // Send notification to the other party
    const isSeller = session.user.companyId === inquiry.listing.companyId
    const recipientEmail = isSeller ? inquiry.buyerAccount.email : inquiry.listing.company.accounts[0]?.email

    if (recipientEmail) {
      await emailQueue.add('notify', {
        type: 'inquiry_message',
        to: recipientEmail,
        senderName: session.user.name || session.user.email,
        message: validated.message,
        inquiryId: params.id,
      })
    }

    return NextResponse.json({ message }, { status: 201 })
  } catch (error: any) {
    logger.error({ error }, 'Failed to add message')
    return NextResponse.json({ error: error.message || 'Failed to add message' }, { status: 500 })
  }
}
