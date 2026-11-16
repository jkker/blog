import type { ExtendedRecordMap, PreviewImage, PreviewImageMap } from 'notion-types'
import { getBlockIcon, getBlockValue, getPageImageUrls, normalizeUrl } from 'notion-utils'
import sharp from 'sharp'

import { mapWithConcurrency } from '#/lib/async'
import { cache } from '#/lib/cache'
import { DEV } from '#/lib/env'

import { mapImageUrl } from './media'

type PreviewImageInput = {
  cacheKey: string
  url: string
}

const loadPreviewImage = cache(
  async ({ cacheKey: _cacheKey, url }: PreviewImageInput): Promise<PreviewImage | null> => {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(10_000) })
      if (!response.ok) throw new Error(`HTTP ${response.status} ${response.statusText}`)

      const input = Buffer.from(await response.arrayBuffer())
      const image = sharp(input).rotate()
      const metadata = await image.metadata()
      if (!metadata.width || !metadata.height)
        throw new Error('Could not determine image dimensions')

      const { data } = await image
        .resize(Math.min(metadata.width, 16), Math.min(metadata.height, 16), { fit: 'inside' })
        .avif({ quality: 20, effort: 0 })
        .toBuffer({ resolveWithObject: true })

      return {
        originalWidth: metadata.width,
        originalHeight: metadata.height,
        dataURIBase64: `data:image/avif;base64,${data.toString('base64')}`,
      }
    } catch (error) {
      if (DEV) {
        const message = error instanceof Error ? error.message : String(error)
        console.warn(`failed to create preview image ${url}: ${message}`)
      }
      return null
    }
  },
  {
    base: 'notion-preview-image',
    ttl: 1000 * 60 * 60 * 24 * 7,
    getKey: ({ cacheKey }) => cacheKey,
  },
)

export async function getPreviewImageMap(recordMap: ExtendedRecordMap): Promise<PreviewImageMap> {
  const urls = [...collectPreviewUrls(recordMap)].filter(
    (url) => !new URL(url).pathname.toLowerCase().endsWith('.gif'),
  )

  return Object.fromEntries(
    await mapWithConcurrency(urls, 8, async (url) => {
      const cacheKey = normalizeUrl(url)
      return [cacheKey, await loadPreviewImage({ cacheKey, url })]
    }),
  )
}

function collectPreviewUrls(recordMap: ExtendedRecordMap) {
  const urls = new Set(getPageImageUrls(recordMap, { mapImageUrl }))

  for (const blockBox of Object.values(recordMap.block ?? {})) {
    const block = getBlockValue(blockBox)
    if (!block) continue

    const icon = getBlockIcon(block, recordMap)
    if (typeof icon !== 'string' || !/^(http|https):\/\/[^ "]+$/u.test(icon)) continue

    const iconUrl = mapImageUrl(icon, block)
    if (iconUrl) urls.add(iconUrl)
  }

  return urls
}
