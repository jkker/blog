import type { Block } from 'notion-types'
import { defaultMapImageUrl } from 'notion-utils'

import { isAbsoluteHttpUrl } from '#/lib/http-url'
import { defaultPageCover } from '#/site.config'

export function getIcon(icon: string | null | undefined, block: Block) {
  if (!icon) return null
  if (icon.length === 1) return icon

  if (isAbsoluteHttpUrl(icon)) return mapImageUrl(icon, block) ?? null

  return icon
}

export function mapImageUrl(url: string | undefined, block: Block) {
  if (!url) return undefined
  if (url === defaultPageCover) return url

  const mappedUrl = defaultMapImageUrl(url, block)

  return mappedUrl
}
