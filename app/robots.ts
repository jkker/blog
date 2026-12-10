import type { MetadataRoute } from 'next'

import { siteUrl } from '#/site.config'

export const dynamic = 'force-static'

const sitemapUrl = `${siteUrl}/sitemap.xml`

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
    },
    sitemap: sitemapUrl,
  }
}
