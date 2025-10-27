import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { approveListing } from '@/server/services/listing.service'
import { hasPermission } from '@/lib/rbac'
import { logger } from '@/lib/logger'

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user || !hasPermission(session.user.role, 'moderation:approve')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const listing = await approveListing(params.id, session.user.id)

    return NextResponse.json({ listing })
  } catch (error: any) {
    logger.error({ error }, 'Failed to approve listing')
    return NextResponse.json({ error: error.message || 'Failed to approve listing' }, { status: 500 })
  }
}
