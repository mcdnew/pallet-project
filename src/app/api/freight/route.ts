import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { createFreightRequestSchema } from '@/lib/validation'
import { createFreightRequest } from '@/server/services/inquiry.service'
import { logger } from '@/lib/logger'
import { emailQueue } from '@/server/workers/queue'

const FREIGHT_PARTNERS = (process.env.FREIGHT_PARTNERS || 'freight@example.com').split(',')

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await req.json()
    const validated = createFreightRequestSchema.parse(body)

    const freightRequest = await createFreightRequest(validated)

    // Send emails to freight partners
    await emailQueue.add('notify', {
      type: 'freight_request',
      partners: FREIGHT_PARTNERS,
      fromPostcode: validated.fromPostcode,
      toPostcode: validated.toPostcode,
      stacks: validated.stacks,
      estWeightKg: validated.estWeightKg,
      freightId: freightRequest.id,
    })

    return NextResponse.json({ freightRequest }, { status: 201 })
  } catch (error: any) {
    logger.error({ error }, 'Failed to create freight request')
    return NextResponse.json(
      { error: error.message || 'Failed to create freight request' },
      { status: 500 }
    )
  }
}
