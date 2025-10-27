import { Queue, Worker, QueueEvents } from 'bullmq'
import { redis } from '@/lib/redis'
import { logger } from '@/lib/logger'
import { processImageIngest } from './image-ingest.worker'
import { processComplianceEvaluate } from './compliance-evaluate.worker'
import { processEmailNotify } from './email-notify.worker'

const connection = {
  host: process.env.REDIS_URL?.split('://')[1]?.split(':')[0] || 'localhost',
  port: parseInt(process.env.REDIS_URL?.split(':')[2] || '6379'),
}

// Queue instances
export const imageIngestQueue = new Queue('image:ingest', { connection })
export const complianceQueue = new Queue('compliance:evaluate', { connection })
export const emailQueue = new Queue('email:notify', { connection })

// Workers
const imageWorker = new Worker('image:ingest', processImageIngest, { connection })
const complianceWorker = new Worker('compliance:evaluate', processComplianceEvaluate, { connection })
const emailWorker = new Worker('email:notify', processEmailNotify, { connection })

// Event handlers
imageWorker.on('completed', (job) => {
  logger.info({ jobId: job.id }, 'Image ingest job completed')
})

imageWorker.on('failed', (job, err) => {
  logger.error({ jobId: job?.id, error: err }, 'Image ingest job failed')
})

complianceWorker.on('completed', (job) => {
  logger.info({ jobId: job.id }, 'Compliance evaluation completed')
})

complianceWorker.on('failed', (job, err) => {
  logger.error({ jobId: job?.id, error: err }, 'Compliance evaluation failed')
})

emailWorker.on('completed', (job) => {
  logger.info({ jobId: job.id }, 'Email notification sent')
})

emailWorker.on('failed', (job, err) => {
  logger.error({ jobId: job?.id, error: err }, 'Email notification failed')
})

// Graceful shutdown
const gracefulShutdown = async () => {
  logger.info('Shutting down workers...')
  await imageWorker.close()
  await complianceWorker.close()
  await emailWorker.close()
  await redis.quit()
  process.exit(0)
}

process.on('SIGTERM', gracefulShutdown)
process.on('SIGINT', gracefulShutdown)

logger.info('Workers started')
