import { revalidatePath, revalidateTag } from 'next/cache'
import type { NextRequest } from 'next/server'

import { getCacheStorage } from '#/lib/cache'

export async function GET(request: NextRequest) {
  const expectedSecret = process.env.REVALIDATE_SECRET?.trim()
  if (!expectedSecret) return new Response('Revalidation is not configured', { status: 503 })

  const secret = request.nextUrl.searchParams.get('secret')
  if (secret !== expectedSecret) return new Response('Invalid token', { status: 401 })

  const path = request.nextUrl.searchParams.get('path')
  if (!path?.startsWith('/') || path.startsWith('//'))
    return Response.json(
      { revalidated: false, message: 'Missing path to revalidate' },
      { status: 400 },
    )

  await getCacheStorage().clear()
  revalidateTag('notion-content', { expire: 0 })
  revalidatePath(path)

  return Response.json({ revalidated: true, path, now: Date.now() })
}
