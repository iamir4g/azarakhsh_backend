import type { NextRequest } from 'next/server'

import { handleApiRequest } from '@/api/router'

type RouteContext = {
  params: Promise<{ route: string[] }>
}

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest, ctx: RouteContext) {
  const { route } = await ctx.params
  return handleApiRequest(req, route)
}

export async function POST(req: NextRequest, ctx: RouteContext) {
  const { route } = await ctx.params
  return handleApiRequest(req, route)
}

export async function OPTIONS(req: NextRequest, ctx: RouteContext) {
  const { route } = await ctx.params
  return handleApiRequest(req, route)
}
