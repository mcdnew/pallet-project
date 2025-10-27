import { z } from 'zod'
import { Grade, Condition, ISPM15, LoadMethod, PhotoAngle, Role } from '@prisma/client'

export const createListingSchema = z.object({
  grade: z.nativeEnum(Grade),
  condition: z.nativeEnum(Condition),
  ispm15: z.nativeEnum(ISPM15),
  qtyAvailable: z.number().int().min(1),
  minOrder: z.number().int().min(1),
  pricePerUnit: z.number().positive(),
  incVat: z.boolean(),
  loadMethod: z.nativeEnum(LoadMethod),
  stackHeightCm: z.number().int().min(50).max(300).optional(),
  leadTimeDays: z.number().int().min(0).max(90),
  pickupPostcode: z.string().min(3).max(10),
  deliveryRadiusKm: z.number().int().min(0).max(500),
  deliveryOffered: z.boolean(),
  title: z.string().min(10).max(200).optional(),
  description: z.string().max(1000).optional(),
  expiresAt: z.string().datetime().optional(),
})

export const updateListingSchema = createListingSchema.partial()

export const createInquirySchema = z.object({
  listingId: z.string().cuid(),
  message: z.string().min(10).max(2000),
  qtyRequested: z.number().int().min(1),
  deliveryNeeded: z.boolean(),
})

export const createInquiryMessageSchema = z.object({
  message: z.string().min(1).max(2000),
})

export const createFreightRequestSchema = z.object({
  inquiryId: z.string().cuid(),
  fromPostcode: z.string().min(3).max(10),
  toPostcode: z.string().min(3).max(10),
  stacks: z.number().int().min(1).max(50),
  estWeightKg: z.number().int().min(1),
})

export const redeemInviteSchema = z.object({
  code: z.string().min(5),
  email: z.string().email(),
  name: z.string().min(2).max(100),
  phone: z.string().optional(),
  country: z.string().length(2),
})

export const updateCompanySchema = z.object({
  legalName: z.string().min(2).max(200).optional(),
  vat: z.string().min(5).max(50).optional(),
  address: z.string().min(10).max(500).optional(),
  epalLicenseNo: z.string().max(50).optional(),
  country: z.string().length(2).optional(),
})

export const searchListingsSchema = z.object({
  country: z.string().length(2).optional(),
  postcode: z.string().optional(),
  radiusKm: z.number().int().min(0).max(500).optional(),
  grade: z.nativeEnum(Grade).optional(),
  condition: z.nativeEnum(Condition).optional(),
  ispm15: z.nativeEnum(ISPM15).optional(),
  minQty: z.number().int().min(1).optional(),
  maxPrice: z.number().positive().optional(),
  deliveryOffered: z.boolean().optional(),
  page: z.number().int().min(1).default(1),
  limit: z.number().int().min(1).max(100).default(20),
})

export const photoUploadSchema = z.object({
  listingId: z.string().cuid(),
  angle: z.nativeEnum(PhotoAngle),
  filename: z.string().max(255),
  contentType: z.string().regex(/^image\/(jpeg|jpg|png)$/),
})

export const photoCompleteSchema = z.object({
  photoId: z.string().cuid(),
  imageHash: z.string().length(64), // SHA-256 hex
  exif: z.record(z.any()).optional(),
})

// Validation helper
export function validateListingTitle(title: string): boolean {
  const blockedKeywords = ['pool', 'chep', 'lpr', 'peco']
  const lowerTitle = title.toLowerCase()
  return !blockedKeywords.some((keyword) => lowerTitle.includes(keyword))
}
