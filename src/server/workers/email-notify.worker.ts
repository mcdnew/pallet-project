import { Job } from 'bullmq'
import {
  sendInquiryNotification,
  sendFreightRequestEmail,
  sendInquiryMessage,
} from '@/lib/email'
import { logger } from '@/lib/logger'

export type EmailNotifyJob =
  | {
      type: 'inquiry'
      to: string
      buyerName: string
      listingTitle: string
      message: string
      inquiryId: string
    }
  | {
      type: 'inquiry_message'
      to: string
      senderName: string
      message: string
      inquiryId: string
    }
  | {
      type: 'freight_request'
      partners: string[]
      fromPostcode: string
      toPostcode: string
      stacks: number
      estWeightKg: number
      freightId: string
    }

export async function processEmailNotify(job: Job<EmailNotifyJob>) {
  const data = job.data

  logger.info({ jobId: job.id, type: data.type }, 'Processing email notification')

  try {
    switch (data.type) {
      case 'inquiry':
        await sendInquiryNotification(
          data.to,
          data.buyerName,
          data.listingTitle,
          data.message,
          data.inquiryId
        )
        break

      case 'inquiry_message':
        await sendInquiryMessage(data.to, data.senderName, data.message, data.inquiryId)
        break

      case 'freight_request':
        await sendFreightRequestEmail(
          data.partners,
          data.fromPostcode,
          data.toPostcode,
          data.stacks,
          data.estWeightKg,
          data.freightId
        )
        break

      default:
        throw new Error(`Unknown email type: ${(data as any).type}`)
    }

    logger.info({ jobId: job.id, type: data.type }, 'Email notification sent')
    return { success: true }
  } catch (error) {
    logger.error({ error, type: data.type }, 'Email notification failed')
    throw error
  }
}
