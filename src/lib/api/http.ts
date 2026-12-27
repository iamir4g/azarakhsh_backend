import { NextResponse, type NextRequest } from 'next/server'

import { LOCALES, type Locale } from '../constants'

export function isLocale(value: string): value is Locale {
  return (LOCALES as readonly string[]).includes(value)
}

export function getAllowedOrigins(): string[] {
  return (process.env.CORS_ORIGINS || '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean)
}

export function applyCors(response: NextResponse, req: NextRequest): NextResponse {
  const origin = req.headers.get('origin')
  if (origin && getAllowedOrigins().includes(origin)) {
    response.headers.set('Access-Control-Allow-Origin', origin)
    response.headers.set('Vary', 'Origin')
    response.headers.set('Access-Control-Allow-Credentials', 'true')
  }
  response.headers.set('Access-Control-Allow-Methods', 'GET,POST,OPTIONS')
  response.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization')
  response.headers.set('Access-Control-Max-Age', '86400')
  return response
}

export function jsonOk(data: unknown, meta?: unknown, status = 200): NextResponse {
  return NextResponse.json(meta !== undefined ? { data, meta } : { data }, { status })
}

export function jsonError(
  code: string,
  message: string,
  status: number,
  fields?: Record<string, string>,
): NextResponse {
  return NextResponse.json(
    { error: { code, message, ...(fields ? { fields } : {}) } },
    { status },
  )
}

export function withCacheHeaders(response: NextResponse, seconds = 60): NextResponse {
  response.headers.set(
    'Cache-Control',
    `public, max-age=0, s-maxage=${seconds}, stale-while-revalidate=${seconds * 5}`,
  )
  return response
}

export function parsePagination(
  url: URL,
  defaultLimit = 24,
  maxLimit = 100,
): { page: number; limit: number } {
  const rawPage = Number.parseInt(url.searchParams.get('page') || '1', 10)
  const rawLimit = Number.parseInt(url.searchParams.get('limit') || String(defaultLimit), 10)
  const page = Number.isFinite(rawPage) && rawPage > 0 ? rawPage : 1
  const limit =
    Number.isFinite(rawLimit) && rawLimit > 0 ? Math.min(maxLimit, rawLimit) : defaultLimit
  return { page, limit }
}

export function buildPaginationMeta(page: number, limit: number, total: number) {
  return {
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  }
}

