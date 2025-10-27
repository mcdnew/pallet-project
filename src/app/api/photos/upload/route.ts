import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { photoUploadSchema } from '@/lib/validation'
import { generateUploadUrl, getPublicUrl } from '@/lib/s3'
import { prisma } from '@/lib/prisma'
import { logger } from '@/lib/logger'
import { hashIp } from '@/lib/utils'

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await req.json()
    const validated = photoUploadSchema.parse(body)

    // Verify listing belongs to user's company
    const listing = await prisma.listing.findUnique({
      where: { id: validated.listingId },
    })

    if (!listing) {
      return NextResponse.json({ error: 'Listing not found' }, { status: 404 })
    }

    if (listing.companyId !== session.user.companyId && session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    // Generate unique key
    const key = `${validated.listingId}/${Date.now()}-${validated.angle}-${validated.filename}`

    // Generate pre-signed upload URL
    const uploadUrl = await generateUploadUrl(key, validated.contentType)
    const publicUrl = getPublicUrl(key)

    // Create photo record
    const ip = req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || 'unknown'

    const photo = await prisma.listingPhoto.create({
      data: {
        listingId: validated.listingId,
        angle: validated.angle,
        url: publicUrl,
        imageHash: '', // Will be filled by worker
        uploaderIpHash: hashIp(ip),
      },
    })

    logger.info({ photoId: photo.id, listingId: validated.listingId }, 'Photo upload initiated')

    return NextResponse.json({
      uploadUrl,
      photoId: photo.id,
      publicUrl,
    })
  } catch (error: any) {
    logger.error({ error }, 'Photo upload failed')
    return NextResponse.json({ error: error.message || 'Photo upload failed' }, { status: 500 })
  }
}
