import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { redeemInviteSchema } from '@/lib/validation'
import { logger } from '@/lib/logger'
import { rateLimitByIp } from '@/lib/rate-limit'

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || 'unknown'

    if (!(await rateLimitByIp(ip))) {
      return NextResponse.json({ error: 'Too many requests' }, { status: 429 })
    }

    const body = await req.json()
    const validated = redeemInviteSchema.parse(body)

    // Check invite code
    const invite = await prisma.inviteCode.findUnique({
      where: { code: validated.code },
    })

    if (!invite) {
      return NextResponse.json({ error: 'Invalid invite code' }, { status: 400 })
    }

    if (invite.expiresAt && invite.expiresAt < new Date()) {
      return NextResponse.json({ error: 'Invite code expired' }, { status: 400 })
    }

    if (invite.usedCount >= invite.maxUses) {
      return NextResponse.json({ error: 'Invite code fully used' }, { status: 400 })
    }

    // Check email domain restriction
    if (invite.emailDomain) {
      const emailDomain = validated.email.split('@')[1]
      if (emailDomain !== invite.emailDomain) {
        return NextResponse.json({ error: 'Email domain not allowed for this invite' }, { status: 400 })
      }
    }

    // Check if account already exists
    const existing = await prisma.account.findUnique({
      where: { email: validated.email },
    })

    if (existing) {
      return NextResponse.json({ error: 'Account already exists' }, { status: 400 })
    }

    // Create company if needed (sellers always need a company)
    let companyId: string | undefined

    if (invite.role === 'seller' || invite.role === 'buyer') {
      const company = await prisma.company.create({
        data: {
          legalName: `${validated.name}'s Company`, // Placeholder
          vat: 'PENDING',
          address: 'PENDING',
          country: validated.country,
          verified: false,
        },
      })
      companyId = company.id
    }

    // Create account
    const account = await prisma.account.create({
      data: {
        email: validated.email,
        name: validated.name,
        role: invite.role,
        phone: validated.phone,
        companyId,
        country: validated.country,
      },
    })

    // Update invite usage
    await prisma.inviteCode.update({
      where: { code: validated.code },
      data: { usedCount: { increment: 1 } },
    })

    logger.info({ accountId: account.id, role: invite.role }, 'Account created via invite')

    return NextResponse.json({
      success: true,
      account: {
        id: account.id,
        email: account.email,
        role: account.role,
        companyId: account.companyId,
      },
    })
  } catch (error: any) {
    logger.error({ error }, 'Invite redemption failed')
    return NextResponse.json(
      { error: error.message || 'Failed to redeem invite' },
      { status: 500 }
    )
  }
}
