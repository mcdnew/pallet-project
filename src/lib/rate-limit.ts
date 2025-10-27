import { redis } from './redis'

export async function rateLimit(
  identifier: string,
  maxRequests: number = 100,
  windowMs: number = 60000
): Promise<{ success: boolean; remaining: number }> {
  const key = `ratelimit:${identifier}`
  const now = Date.now()
  const windowStart = now - windowMs

  try {
    // Remove old entries
    await redis.zremrangebyscore(key, 0, windowStart)

    // Count requests in current window
    const count = await redis.zcard(key)

    if (count >= maxRequests) {
      return { success: false, remaining: 0 }
    }

    // Add current request
    await redis.zadd(key, now, `${now}:${Math.random()}`)
    await redis.pexpire(key, windowMs)

    return { success: true, remaining: maxRequests - count - 1 }
  } catch (error) {
    // If Redis is down, allow the request (fail open)
    console.error('Rate limit error:', error)
    return { success: true, remaining: maxRequests }
  }
}

export async function rateLimitByIp(ip: string): Promise<boolean> {
  const { success } = await rateLimit(
    `ip:${ip}`,
    parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100'),
    parseInt(process.env.RATE_LIMIT_WINDOW_MS || '60000')
  )
  return success
}

export async function rateLimitByEmail(email: string): Promise<boolean> {
  // Stricter limit for email operations (magic links, etc.)
  const { success } = await rateLimit(`email:${email}`, 5, 300000) // 5 per 5 minutes
  return success
}
