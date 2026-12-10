import type { MetadataRoute } from 'next'

import { getSiteMap } from '#/lib/notion/site-map'
import { trimSlashes } from '#/lib/utils'
import { navigationLinks, pageUrlOverrides, siteUrl } from '#/site.config'

export const dynamic = 'force-static'

const staticRoutes = ['', 'feed', 'projects/nyu-academic-calendar', 'projects/nyu-space'] as const

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const lastModified = new Date()
  const { canonicalPageMap } = await getSiteMap()

  return [...new Set([...staticRoutes, ...getConfiguredRoutes(), ...Object.keys(canonicalPageMap)])]
    .toSorted((a, b) => a.localeCompare(b))
    .map((path) => {
      const isRootPath = path.length === 0

      return {
        url: isRootPath ? siteUrl : `${siteUrl}/${path}`,
        lastModified,
        changeFrequency: 'daily',
        priority: isRootPath ? 1 : 0.7,
      }
    })
}

function getConfiguredRoutes() {
  return [
    ...Object.keys(pageUrlOverrides),
    ...navigationLinks
      .map((link) => link.url)
      .filter(isInternalPath)
      .map(trimSlashes),
  ]
    .map(trimSlashes)
    .filter((path) => path.length > 0)
}

function isInternalPath(path: string) {
  return path.startsWith('/')
}
