import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { photoCompleteSchema } from '@/lib/validation'
import { prisma } from '@/lib/prisma'
import { logger } from '@/lib/logger'
import { imageIngestQueue } from '@/server/workers/queue'

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await req.json()
    const validated = photoCompleteSchema.parse(body)

    // Verify photo belongs to user
    const photo = await prisma.listingPhoto.findUnique({
      where: { id: validated.photoId },
      include: {
        listing: true,
      },
    })

    if (!photo) {
      return NextResponse.json({ error: 'Photo not found' }, { status: 404 })
    }

    if (photo.listing.companyId !== session.user.companyId && session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    // Update photo with hash and EXIF
    await prisma.listingPhoto.update({
      where: { id: validated.photoId },
      data: {
        imageHash: validated.imageHash,
        exif: validated.exif || {},
      },
    })

    // Queue image ingest job for additional processing
    const ip = req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || 'unknown'
    await imageIngestQueue.add('ingest', {
      photoId: validated.photoId,
      url: photo.url,
      uploaderIp: ip,
    })

    logger.info({ photoId: validated.photoId }, 'Photo upload completed')

    return NextResponse.json({ success: true })
  } catch (error: any) {
    logger.error({ error }, 'Photo completion failed')
    return NextResponse.json({ error: error.message || 'Photo completion failed' }, { status: 500 })
  }
}
