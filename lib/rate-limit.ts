import { NextRequest, NextResponse } from 'next/server'

type RateLimitEntry = {
  count: number
  resetTime: number
}

const rateLimitMap = new Map<string, RateLimitEntry>()

setInterval(() => {
  const now = Date.now()
  for (const [key, entry] of rateLimitMap.entries()) {
    if (now > entry.resetTime) {
      rateLimitMap.delete(key)
    }
  }
}, 60000)

function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get('x-forwarded-for')
  if (forwarded) {
    return forwarded.split(',')[0].trim()
  }
  const realIp = request.headers.get('x-real-ip')
  if (realIp) {
    return realIp
  }
  return 'unknown'
}

function getUserAgent(request: NextRequest): string {
  return request.headers.get('user-agent') || 'unknown'
}

function generateFingerprint(request: NextRequest): string {
  const ip = getClientIp(request)
  const userAgent = getUserAgent(request)
  return `${ip}:${userAgent.slice(0, 50)}`
}

export function rateLimit(limit: number, windowMs: number) {
  return (
    request: NextRequest
  ): { success: boolean; remaining: number; resetTime: number } | NextResponse => {
    const fingerprint = generateFingerprint(request)
    const now = Date.now()
    const entry = rateLimitMap.get(fingerprint)

    if (!entry || now > entry.resetTime) {
      rateLimitMap.set(fingerprint, { count: 1, resetTime: now + windowMs })
      return { success: true, remaining: limit - 1, resetTime: now + windowMs }
    }

    if (entry.count >= limit) {
      const retryAfter = Math.ceil((entry.resetTime - now) / 1000)
      return NextResponse.json(
        {
          error: 'Too many searches. Please try again later.',
          retryAfter,
        },
        {
          status: 429,
          headers: {
            'Retry-After': String(retryAfter),
            'X-RateLimit-Limit': String(limit),
            'X-RateLimit-Remaining': '0',
            'X-RateLimit-Reset': String(Math.ceil(entry.resetTime / 1000)),
          },
        }
      )
    }

    entry.count++
    return { success: true, remaining: limit - entry.count, resetTime: entry.resetTime }
  }
}

export const searchRateLimit = rateLimit(10, 60 * 60 * 1000)
