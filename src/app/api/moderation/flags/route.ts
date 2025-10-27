import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { getPendingFlags, resolveComplianceFlag } from '@/server/services/compliance.service'
import { hasPermission } from '@/lib/rbac'
import { logger } from '@/lib/logger'

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user || !hasPermission(session.user.role, 'moderation:access')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(req.url)
    const severity = searchParams.get('severity') as any

    const flags = await getPendingFlags(severity)

    return NextResponse.json({ flags })
  } catch (error: any) {
    logger.error({ error }, 'Failed to get flags')
    return NextResponse.json({ error: 'Failed to get flags' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user || !hasPermission(session.user.role, 'moderation:access')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await req.json()
    const { flagId } = body

    if (!flagId) {
      return NextResponse.json({ error: 'Flag ID required' }, { status: 400 })
    }

    const flag = await resolveComplianceFlag(flagId, session.user.id)

    return NextResponse.json({ flag })
  } catch (error: any) {
    logger.error({ error }, 'Failed to resolve flag')
    return NextResponse.json({ error: error.message || 'Failed to resolve flag' }, { status: 500 })
  }
}
