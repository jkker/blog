import RSS from 'rss'

import { getHomePageData } from '#/lib/notion/page-data'
import { resolveInternalHref } from '#/lib/utils'
import { name, siteUrl } from '#/site.config'

export const revalidate = 86_400
export const dynamic = 'force-dynamic'

export async function GET() {
  const { postList } = await getHomePageData()
  const ttlMinutes = 24 * 60
  const ttlSeconds = ttlMinutes * 60
  const feedUrl = `${siteUrl}/feed.xml`
  const cacheControl = `public, max-age=${ttlSeconds}, stale-while-revalidate=${ttlSeconds}`

  const feed = new RSS({
    title: name,
    site_url: siteUrl,
    feed_url: feedUrl,
    language: 'en',
    ttl: ttlMinutes,
  })

  for (const post of postList) {
    const postUrl = resolveInternalHref(post.url)

    feed.item({
      title: post.title,
      url: `${siteUrl}${postUrl}`,
      date: new Date(post.date),
      description: post.description,
    })
  }

  return new Response(feed.xml({ indent: true }), {
    headers: {
      'Cache-Control': cacheControl,
      'Content-Type': 'text/xml; charset=utf-8',
    },
  })
}
