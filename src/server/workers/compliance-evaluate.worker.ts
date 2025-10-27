import { Job } from 'bullmq'
import { evaluateListingCompliance, createComplianceFlags } from '@/server/services/compliance.service'
import { logger } from '@/lib/logger'

export interface ComplianceEvaluateJob {
  listingId: string
}

export async function processComplianceEvaluate(job: Job<ComplianceEvaluateJob>) {
  const { listingId } = job.data

  logger.info({ jobId: job.id, listingId }, 'Evaluating listing compliance')

  try {
    const result = await evaluateListingCompliance(listingId)

    if (!result.passed && result.flags.length > 0) {
      await createComplianceFlags(listingId, result.flags)
    }

    logger.info(
      {
        listingId,
        passed: result.passed,
        flagCount: result.flags.length,
      },
      'Compliance evaluation completed'
    )

    return {
      success: true,
      passed: result.passed,
      flagCount: result.flags.length,
    }
  } catch (error) {
    logger.error({ error, listingId }, 'Compliance evaluation failed')
    throw error
  }
}
