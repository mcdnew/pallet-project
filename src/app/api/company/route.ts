import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { updateCompanySchema } from '@/lib/validation'
import { updateCompany } from '@/server/services/company.service'
import { logger } from '@/lib/logger'

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    if (!session.user.companyId) {
      return NextResponse.json({ error: 'No company associated' }, { status: 404 })
    }

    const company = await prisma.company.findUnique({
      where: { id: session.user.companyId },
      include: {
        accounts: true,
      },
    })

    return NextResponse.json({ company })
  } catch (error: any) {
    logger.error({ error }, 'Failed to get company')
    return NextResponse.json({ error: 'Failed to get company' }, { status: 500 })
  }
}

export async function PUT(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    if (!session.user.companyId) {
      return NextResponse.json({ error: 'No company associated' }, { status: 404 })
    }

    const body = await req.json()
    const validated = updateCompanySchema.parse(body)

    const company = await updateCompany(session.user.companyId, validated, session.user.id)

    return NextResponse.json({ company })
  } catch (error: any) {
    logger.error({ error }, 'Failed to update company')
    return NextResponse.json({ error: error.message || 'Failed to update company' }, { status: 500 })
  }
}
