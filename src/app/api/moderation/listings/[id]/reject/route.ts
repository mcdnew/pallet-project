import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { rejectListing } from '@/server/services/listing.service'
import { hasPermission } from '@/lib/rbac'
import { logger } from '@/lib/logger'

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user || !hasPermission(session.user.role, 'moderation:reject')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await req.json()
    const { reason } = body

    if (!reason) {
      return NextResponse.json({ error: 'Reason required' }, { status: 400 })
    }

    const listing = await rejectListing(params.id, reason, session.user.id)

    return NextResponse.json({ listing })
  } catch (error: any) {
    logger.error({ error }, 'Failed to reject listing')
    return NextResponse.json({ error: error.message || 'Failed to reject listing' }, { status: 500 })
  }
}
