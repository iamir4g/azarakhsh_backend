import type { NextRequest, NextResponse } from 'next/server'

import type { Locale } from '@/lib/constants'

export type HandlerContext = {
  req: NextRequest
  url: URL
  locale: Locale
  params: Record<string, string>
}

export type ApiHandler = (ctx: HandlerContext) => Promise<NextResponse> | NextResponse
