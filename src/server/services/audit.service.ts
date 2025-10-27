import { prisma } from '@/lib/prisma'
import { logger } from '@/lib/logger'

export async function createAudit(data: {
  entity: string
  entityId: string
  action: string
  actorId: string
  meta?: any
}) {
  const audit = await prisma.audit.create({
    data,
  })

  logger.info({ auditId: audit.id, entity: data.entity, action: data.action }, 'Audit entry created')
  return audit
}

export async function getAuditLog(filters?: {
  entity?: string
  entityId?: string
  actorId?: string
  limit?: number
}) {
  const { entity, entityId, actorId, limit = 100 } = filters || {}

  return await prisma.audit.findMany({
    where: {
      ...(entity && { entity }),
      ...(entityId && { entityId }),
      ...(actorId && { actorId }),
    },
    include: {
      actor: {
        select: {
          name: true,
          email: true,
          role: true,
        },
      },
    },
    orderBy: { timestamp: 'desc' },
    take: limit,
  })
}

export async function getAuditStats() {
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)

  const [totalActions, recentActions, actionsByType] = await Promise.all([
    prisma.audit.count(),
    prisma.audit.count({
      where: {
        timestamp: {
          gte: thirtyDaysAgo,
        },
      },
    }),
    prisma.audit.groupBy({
      by: ['action'],
      _count: true,
      where: {
        timestamp: {
          gte: thirtyDaysAgo,
        },
      },
    }),
  ])

  return {
    totalActions,
    recentActions,
    actionsByType: actionsByType.reduce((acc, item) => {
      acc[item.action] = item._count
      return acc
    }, {} as Record<string, number>),
  }
}
