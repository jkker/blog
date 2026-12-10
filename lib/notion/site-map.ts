import 'server-only'
import { getAllPagesInSpace, getBlockValue, getPageProperty } from 'notion-utils'

import { cache } from '#/lib/cache'
import { DEV } from '#/lib/env'
import type { SiteMap } from '#/lib/types'
import {
  rootNotionPageId,
  rootNotionSpaceId,
  includeNotionIdInUrls,
  pageUrlOverrides,
} from '#/site.config'

import { notion } from './client.server'
import { getCanonicalPageId } from './url'

export const getSiteMap = cache(
  async () => {
    const pageMap = await getAllPagesInSpace(
      rootNotionPageId,
      rootNotionSpaceId ?? undefined,
      async (pageId) => {
        // Keep the full crawl below Notion's request burst limit.
        await new Promise((resolve) => setTimeout(resolve, 350))
        return notion.getPage(pageId, {
          signFileUrls: false,
          concurrency: 1,
        })
      },
      { concurrency: 1 },
    )

    const canonicalPageMap: SiteMap['canonicalPageMap'] = {}
    for (const currentPageId of Object.keys(pageMap).toSorted()) {
      const recordMap = pageMap[currentPageId]
      if (!recordMap) throw new Error(`Error loading page "${currentPageId}"`)

      const block = getBlockValue(recordMap.block[currentPageId])
      if (!(getPageProperty<boolean | null>('Public', block!, recordMap) ?? true)) continue

      const canonicalPageId = getCanonicalPageId(currentPageId, recordMap, {
        uuid: includeNotionIdInUrls,
      })
      if (!canonicalPageId) continue

      if (canonicalPageMap[canonicalPageId]) {
        if (pageUrlOverrides[`/${canonicalPageId}`] === currentPageId.replaceAll('-', '')) {
          canonicalPageMap[canonicalPageId] = currentPageId
          continue
        }
        console.warn('duplicate canonical page id', {
          canonicalPageId,
          pageId: currentPageId,
          existingPageId: canonicalPageMap[canonicalPageId],
        })
        continue
      }

      canonicalPageMap[canonicalPageId] = currentPageId
    }

    return { canonicalPageMap }
  },
  {
    base: 'notion-route-index',
    ttl: DEV ? 900_000 : 0,
    getKey: () =>
      JSON.stringify([
        rootNotionPageId,
        rootNotionSpaceId,
        includeNotionIdInUrls,
        pageUrlOverrides,
      ]),
  },
)
