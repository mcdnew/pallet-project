import { prisma } from '@/lib/prisma'
import { ComplianceType, ComplianceSeverity, Condition, ISPM15, PhotoAngle } from '@prisma/client'
import { logger } from '@/lib/logger'

export interface ComplianceCheckResult {
  passed: boolean
  flags: Array<{
    type: ComplianceType
    severity: ComplianceSeverity
    message: string
  }>
}

export async function evaluateListingCompliance(listingId: string): Promise<ComplianceCheckResult> {
  const listing = await prisma.listing.findUnique({
    where: { id: listingId },
    include: { photos: true },
  })

  if (!listing) {
    throw new Error('Listing not found')
  }

  const flags: Array<{
    type: ComplianceType
    severity: ComplianceSeverity
    message: string
  }> = []

  const photoAngles = new Set(listing.photos.map((p) => p.angle))

  // Rule 1: Repaired pallets must have center_block photo
  if (listing.condition === Condition.repaired && !photoAngles.has(PhotoAngle.center_block)) {
    flags.push({
      type: ComplianceType.missing_stamp,
      severity: ComplianceSeverity.high,
      message: 'Repaired pallet missing center block photo showing producer code and repair nail',
    })
  }

  // Rule 2: ISPM-15 pallets must have bundle or top photo with marking
  if (listing.ispm15 !== ISPM15.none) {
    const hasBundlePhoto = photoAngles.has(PhotoAngle.bundle_marking)
    const hasTopPhoto = photoAngles.has(PhotoAngle.top_view)

    // Check if any photo has ISPM-15 indicators in EXIF or filename
    const hasISPM15Evidence = listing.photos.some((photo) => {
      if (photo.exif && typeof photo.exif === 'object') {
        const exifStr = JSON.stringify(photo.exif).toLowerCase()
        return exifStr.includes('ippc') || exifStr.includes('ispm') || exifStr.includes(listing.ispm15.toLowerCase())
      }
      return false
    })

    if (!hasBundlePhoto && !hasTopPhoto) {
      flags.push({
        type: ComplianceType.missing_angle,
        severity: ComplianceSeverity.med,
        message: 'Missing bundle_marking or top_view photo required for ISPM-15 verification',
      })
    } else if (!hasISPM15Evidence) {
      flags.push({
        type: ComplianceType.inconsistent_ispm15,
        severity: ComplianceSeverity.med,
        message: `ISPM-15 ${listing.ispm15.toUpperCase()} treatment claimed but no supporting evidence found in photos`,
      })
    }
  }

  // Rule 3: All listings should have minimum required angles
  const requiredAngles = [PhotoAngle.stamp_left_epal, PhotoAngle.stamp_right_eur]
  const missingAngles = requiredAngles.filter((angle) => !photoAngles.has(angle))

  if (missingAngles.length > 0) {
    flags.push({
      type: ComplianceType.missing_angle,
      severity: ComplianceSeverity.med,
      message: `Missing required photo angles: ${missingAngles.join(', ')}`,
    })
  }

  // Rule 4: New pallets should have all photo angles
  if (listing.condition === Condition.new) {
    const allAngles = Object.values(PhotoAngle)
    const newPalletMissing = allAngles.filter((angle) => !photoAngles.has(angle))

    if (newPalletMissing.length > 0) {
      flags.push({
        type: ComplianceType.missing_angle,
        severity: ComplianceSeverity.low,
        message: `New pallets should include all photo angles. Missing: ${newPalletMissing.join(', ')}`,
      })
    }
  }

  return {
    passed: flags.length === 0,
    flags,
  }
}

export async function createComplianceFlags(
  listingId: string,
  flags: Array<{
    type: ComplianceType
    severity: ComplianceSeverity
    message: string
  }>
) {
  for (const flag of flags) {
    await prisma.complianceFlag.create({
      data: {
        listingId,
        type: flag.type,
        severity: flag.severity,
        message: flag.message,
        resolved: false,
      },
    })
  }

  logger.info({ listingId, flagCount: flags.length }, 'Compliance flags created')
}

export async function resolveComplianceFlag(flagId: string, actorId: string) {
  const flag = await prisma.complianceFlag.update({
    where: { id: flagId },
    data: { resolved: true },
  })

  await prisma.audit.create({
    data: {
      entity: 'ComplianceFlag',
      entityId: flagId,
      action: 'RESOLVE',
      actorId,
      meta: { type: flag.type },
    },
  })

  logger.info({ flagId, actorId }, 'Compliance flag resolved')
  return flag
}

export async function getPendingFlags(severity?: ComplianceSeverity) {
  return await prisma.complianceFlag.findMany({
    where: {
      resolved: false,
      ...(severity && { severity }),
    },
    include: {
      listing: {
        include: {
          company: true,
        },
      },
    },
    orderBy: [{ severity: 'desc' }, { createdAt: 'asc' }],
  })
}
