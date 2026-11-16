import { invert } from 'es-toolkit/object'
import type { ExtendedRecordMap } from 'notion-types'
import { getCanonicalPageId as getCanonicalPageIdImpl, parsePageId, uuidToId } from 'notion-utils'

import type { Site } from '#/lib/types'
import { pageUrlOverrides, includeNotionIdInUrls } from '#/site.config'

const inversePageUrlOverrides = invert(pageUrlOverrides)

export function getCanonicalPageId(
  pageId: string,
  recordMap: ExtendedRecordMap,
  { uuid = true }: { uuid?: boolean } = {},
) {
  const cleanPageId = parsePageId(pageId, { uuid: false })
  if (!cleanPageId) return null

  const override = inversePageUrlOverrides[cleanPageId]
  if (typeof override === 'string') return override.replace(/^\/+/, '')

  const canonicalPageId = getCanonicalPageIdImpl(pageId, recordMap, { uuid })
  const reservedPageId = canonicalPageId ? pageUrlOverrides[`/${canonicalPageId}`] : undefined
  if (reservedPageId && reservedPageId !== cleanPageId) return `${canonicalPageId}-${cleanPageId}`
  return canonicalPageId
}

export const mapPageUrl =
  (site: Site, recordMap: ExtendedRecordMap, searchParams?: URLSearchParams) =>
  (pageId = '') => {
    const pageUuid = parsePageId(pageId, { uuid: true })
    if (!pageUuid) return createUrl('/', searchParams)

    if (uuidToId(pageUuid) === site.rootNotionPageId) return createUrl('/', searchParams)

    return createUrl(
      `/${getCanonicalPageId(pageUuid, recordMap, { uuid: includeNotionIdInUrls })}`,
      searchParams,
    )
  }

export const getCanonicalPageUrl =
  (site: Site, recordMap: ExtendedRecordMap) =>
  (pageId = '') => {
    const pageUuid = parsePageId(pageId, { uuid: true })
    if (!pageUuid) return `https://${site.domain}`

    if (uuidToId(pageUuid) === site.rootNotionPageId) return `https://${site.domain}`

    return `https://${site.domain}/${getCanonicalPageId(pageUuid, recordMap, {
      uuid: includeNotionIdInUrls,
    })}`
  }

function createUrl(path: string, searchParams?: URLSearchParams) {
  if (!searchParams) return path

  return [path, searchParams.toString()].filter(Boolean).join('?')
}
