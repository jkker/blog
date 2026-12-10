import 'server-only'
import { type } from 'arktype'
import { Marked, type RendererObject } from 'marked'
import type { CollectionPropertySchemaMap, ExtendedRecordMap } from 'notion-types'
import {
  getBlockIcon,
  getBlockTitle,
  getBlockValue,
  getBlockParentPage,
  getBlockCollectionId,
  getPageProperty,
  getPageTableOfContents,
  getStableNotionFileSource,
  mergeRecordMaps,
  normalizeUrl,
  parsePageId,
  uuidToId,
} from 'notion-utils'

import defaultCoverImage from '#/lib/default-cover-image'
import type { Block, Site } from '#/lib/types'
import { escapeHtml } from '#/lib/utils'
import {
  defaultPageCover,
  description,
  domain,
  includeNotionIdInUrls,
  isPreviewImageSupportEnabled,
  name,
  navigationLinks,
  pageUrlOverrides,
  postsCollectionId,
  rootNotionPageId,
  rootNotionSpaceId,
} from '#/site.config'

import { mapWithConcurrency } from '../async'
import { cache } from '../cache'
import { estimateNotionReadingTime } from '../reading-time'
import { notion } from './client.server'
import { highlightNotionCodeBlocks } from './code.server'
import { getIcon, mapImageUrl } from './media'
import { getPreviewImageMap } from './media.server'
import { relationQueryResult, sanitizePublicRecordMap } from './public-record-map'
import { getSiteMap } from './site-map'
import { getCanonicalPageId, getCanonicalPageUrl, mapPageUrl } from './url'

const collectionSorts = type({
  property: 'string',
  direction: "'ascending' | 'descending'",
}).array()
const pageSortIds = type('string[]')
const richTextProperty = type(['string', '...', 'unknown[]']).array()
const objectProperties = type({ '[string]': 'unknown' })

type CollectionSort = (typeof collectionSorts.infer)[number]

const homePostOrder = [
  'workshop-nodejs-debugging-in-vs-code',
  'intro-to-markdown',
  'campuswire-upvote-bot',
  'how-to-check-your-campuswire-rep-ranking',
  'workshop-git-cli-and-your-spirit-animal',
  'learning-machine-learning',
  'building-a-http-server-from-scratch',
  'welcome-to-the-oasis-of-the-real',
  'connecting-to-github-with-ssh',
  'web-dev-notes',
] as const

const site: Site = {
  domain,
  name,
  rootNotionPageId,
  rootNotionSpaceId: rootNotionSpaceId ?? null,
  description,
}

const descriptionMarkdown = new Marked({
  async: false,
  gfm: true,
  renderer: createDescriptionRenderer(),
})

export type BlogPost = {
  id: string
  title: string
  icon: string | null
  coverImage: CoverImage
  tags: Array<{ name: string; color: string }>
  date: number
  description: string
  descriptionHtml: string
  url: string | null
}

export type CoverImage = {
  src: string
  sizes?: string
  unoptimized?: boolean
  originalWidth?: number
  originalHeight?: number
  width?: number
  height?: number
  type?: string
  dataURIBase64?: string
  blurDataURL?: string
  mobileSrc?: string
  mobileWidth?: number
  mobileHeight?: number
}

const getNavigationLinkRecordMaps = cache(
  async (): Promise<ExtendedRecordMap[]> => {
    const navigationLinkPageIds = navigationLinks
      .map((link) => link.pageId)
      .filter((pageId): pageId is string => Boolean(pageId))

    return mapWithConcurrency(navigationLinkPageIds, 4, (navigationLinkPageId) =>
      notion.getPage(navigationLinkPageId, {
        chunkLimit: 1,
        fetchMissingBlocks: false,
        fetchCollections: false,
        signFileUrls: false,
      }),
    )
  },
  {
    base: 'notion-navigation-pages',
    ttl: 1000 * 60 * 60 * 24,
  },
)

const getNotionPage = cache(
  async (pageId: string): Promise<ExtendedRecordMap> => {
    let recordMap = await notion.getPage(pageId, { signFileUrls: false })

    for (const navigationLinkRecordMap of await getNavigationLinkRecordMaps())
      recordMap = mergeRecordMaps(recordMap, navigationLinkRecordMap)

    sanitizePublicRecordMap(recordMap, pageId)
    // Resolve uploaded files through Notion when opened. S3 signatures expire after the build.
    for (const box of Object.values(recordMap.block)) {
      const block = getBlockValue(box)
      if (
        block?.type !== 'pdf' &&
        block?.type !== 'file' &&
        block?.type !== 'video' &&
        block?.type !== 'audio'
      )
        continue
      const source = block.properties?.source?.[0]?.[0]
      const file = source && getStableNotionFileSource(source)
      if (file) {
        const params = new URLSearchParams({ table: 'block', id: block.id })
        recordMap.signed_urls[block.id] =
          `https://app.notion.com/signed/${encodeURIComponent(file)}?${params}`
      }
    }
    if (isPreviewImageSupportEnabled) recordMap.preview_images = await getPreviewImageMap(recordMap)

    normalizeCollectionQuerySorts(recordMap)
    return recordMap
  },
  {
    base: 'notion-page-static-media',
    ttl: 1000 * 60 * 60 * 24,
  },
)

async function getPublicPage(pageId = parsePageId(rootNotionPageId)) {
  if (!pageId) return null

  let recordMap: ExtendedRecordMap
  try {
    recordMap = await getNotionPage(pageId)
  } catch (error) {
    if (error instanceof Error && error.message.startsWith('Notion page not found')) return null
    throw error
  }
  const block = getBlockValue(recordMap.block[pageId])
  if (!block || getPageProperty<boolean | null>('Public', block, recordMap) === false) return null
  if (site.rootNotionSpaceId && block.space_id && block.space_id !== site.rootNotionSpaceId)
    return null
  return { recordMap, block, pageId }
}

async function resolveCanonicalPageId(rawPageId: string): Promise<string | undefined> {
  // Production prerendering can supply encoded Unicode params while dev supplies decoded text.
  try {
    rawPageId = decodeURIComponent(rawPageId)
  } catch {
    return undefined
  }
  const override = pageUrlOverrides[`/${rawPageId}`]
  if (override) return parsePageId(override) ?? undefined
  const directPageId = parsePageId(rawPageId)
  if (
    directPageId &&
    (uuidToId(directPageId) === rootNotionPageId ||
      Object.values(pageUrlOverrides).includes(uuidToId(directPageId)))
  )
    return directPageId
  const { canonicalPageMap } = await getSiteMap()
  if (directPageId)
    return Object.values(canonicalPageMap).includes(directPageId) ? directPageId : undefined

  return canonicalPageMap[rawPageId]
}

export const getHomePageData = cache(
  async function getHomePageData() {
    const page = await getPublicPage()
    if (!page) throw new Error('Unable to resolve public home page')
    const { recordMap } = page

    const collectionId = parsePageId(postsCollectionId)
    if (!collectionId) throw new Error('Invalid posts collection id')

    const collectionSchema = getBlockValue(recordMap.collection[collectionId])?.schema ?? {}
    const tagColorMap = getTagColorMap(collectionSchema)
    const unorderedPosts = Object.entries(recordMap.block).flatMap(([id, blockValue]) => {
      const post = buildBlogPost({
        id,
        collectionId,
        block: getBlockValue(blockValue),
        recordMap,
        tagColorMap,
      })

      return post ? [post] : []
    })
    const postMap = new Map<string, BlogPost>()
    for (const post of unorderedPosts) {
      postMap.set(post.id, post)

      const normalizedPostId = parsePageId(post.id)
      if (normalizedPostId) postMap.set(normalizedPostId, post)
    }
    const remainingPosts = new Map(unorderedPosts.map((post) => [post.id, post]))
    const orderedPosts = getCollectionViewPageSort(recordMap, collectionId).flatMap(
      (id: string) => {
        const post = postMap.get(id)
        if (!post) return []
        remainingPosts.delete(post.id)
        return [post]
      },
    )
    const postList = sortHomePosts([...orderedPosts, ...remainingPosts.values()])

    return {
      title: name,
      description,
      coverImage: {
        ...defaultCoverImage,
        sizes: '100vw',
      },
      postList,
    }
  },
  {
    base: 'notion-home-page-data',
    ttl: 1000 * 60 * 15,
  },
)

export async function getDynamicPageData(rawPageId: string) {
  const id =
    rawPageId === 'index' ? parsePageId(rootNotionPageId) : await resolveCanonicalPageId(rawPageId)
  return id ? getArticleData(id) : null
}

const getArticleData = cache(
  async (id: string) => {
    const page = await getPublicPage(id)
    if (!page) return null
    const { recordMap, block, pageId } = page

    await highlightNotionCodeBlocks(recordMap)

    const pageUrl = mapPageUrl(site, recordMap)
    const breadcrumbs = []
    for (
      let ancestor: Block | null | undefined = block;
      ancestor;
      ancestor = getBlockParentPage(ancestor, recordMap)
    ) {
      const title = getBlockTitle(ancestor, recordMap)
      const icon = getBlockIcon(ancestor, recordMap)
      if (!title && !icon) break
      if (uuidToId(ancestor.id) !== rootNotionPageId)
        breadcrumbs.unshift({
          title,
          icon: getIcon(icon, block),
          active: ancestor.id === pageId,
          url: pageUrl(ancestor.id),
          pageId: ancestor.id,
        })
    }

    const canonicalPageUrl = getCanonicalPageUrl(site, recordMap)(pageId)
    const socialImage = mapImageUrl(
      getPageProperty<string>('Social Image', block, recordMap) ??
        getPageCover(block) ??
        defaultPageCover,
      block,
    )
    const description = getPageProperty<string>('Description', block, recordMap)
    const noBg = !!getPageProperty<string>('noBg', block, recordMap)
    const tableOfContent =
      block.type === 'page'
        ? getPageTableOfContents(block, recordMap).map(({ id, text, indentLevel }) => ({
            id: uuidToId(id),
            text,
            indentLevel,
          }))
        : []

    return {
      title: getBlockTitle(block, recordMap) || site.name,
      description,
      canonicalPageUrl,
      socialImage,
      tableOfContent,
      recordMap,
      site,
      pageId,
      breadcrumbs,
      coverImage: getCoverImage(recordMap, block),
      tags: getPageTags(block, recordMap),
      date:
        getPageProperty<number>('Published', block, recordMap) ?? block.created_time ?? Date.now(),
      readingTime: estimateNotionReadingTime(recordMap, 'en'),
      noBg,
    }
  },
  {
    base: 'notion-article-by-id',
    ttl: 1000 * 60 * 15,
  },
)

function buildBlogPost({
  id,
  collectionId,
  block,
  recordMap,
  tagColorMap,
}: {
  id: string
  collectionId: string
  block: Block | undefined
  recordMap: ExtendedRecordMap
  tagColorMap: Record<string, string | undefined>
}): BlogPost | null {
  if (!block) return null
  if (parsePageId(block.parent_id) !== collectionId) return null
  if (!(getPageProperty<boolean | null>('Public', block, recordMap) ?? true)) return null

  const description = getPageProperty<string>('Description', block, recordMap) ?? ''
  const canonicalPageId = getCanonicalPageId(parsePageId(id, { uuid: true }) ?? id, recordMap, {
    uuid: includeNotionIdInUrls,
  })

  return {
    id,
    title: getBlockTitle(block, recordMap),
    icon: getIcon(getBlockIcon(block, recordMap), block),
    coverImage: getCoverImage(recordMap, block),
    tags: getPageTags(block, recordMap).map((tag) => ({
      name: tag,
      color: tagColorMap[tag] ?? 'gray',
    })),
    date: getPageProperty<number>('Published', block, recordMap) ?? block.created_time,
    description,
    descriptionHtml: renderBlogDescriptionHtml(description),
    url: typeof canonicalPageId === 'string' ? canonicalPageId : null,
  }
}

export function renderBlogDescriptionHtml(description: string | undefined): string {
  const source = description?.trim()
  if (!source) return ''

  return descriptionMarkdown.parse(source, { async: false })
}

function createDescriptionRenderer(): RendererObject {
  const anchorClassName =
    'pointer-events-auto relative z-20 font-medium text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-800 dark:text-primary-300 dark:decoration-primary-500 dark:hover:text-primary-200'
  const codeClassName =
    'rounded bg-gray-100 px-1 py-0.5 font-mono text-[0.9em] text-red-700 dark:bg-gray-700 dark:text-red-200'

  return {
    paragraph({ tokens }) {
      return `<span>${this.parser.parseInline(tokens)}</span>`
    },
    codespan({ text }) {
      return `<code class="${codeClassName}">${escapeHtml(text)}</code>`
    },
    link({ href, title, tokens }) {
      if (!isSafeHref(href)) return `<span>${this.parser.parseInline(tokens)}</span>`

      const external = !(href.startsWith('/') || href.startsWith('#'))
      const titleAttribute = title ? ` title="${escapeHtml(title)}"` : ''
      const targetAttributes = external ? ' target="_blank" rel="noopener noreferrer"' : ''

      return `<a href="${escapeHtml(href)}" class="${anchorClassName}"${titleAttribute}${targetAttributes}>${this.parser.parseInline(tokens)}</a>`
    },
    html() {
      return ''
    },
    image({ text }) {
      return escapeHtml(text)
    },
  }
}

function getPageCover(block: Block) {
  return block.type === 'page' || block.type === 'collection_view_page'
    ? block.format?.page_cover
    : undefined
}

function getCoverImage(recordMap: ExtendedRecordMap, block: Block): CoverImage {
  const coverImageSrc = mapImageUrl(getPageCover(block), block)
  if (!coverImageSrc)
    return { src: '/images/space.webp', originalWidth: 2048, originalHeight: 1024 }

  const previewImage =
    recordMap.preview_images?.[coverImageSrc] ??
    recordMap.preview_images?.[normalizeUrl(coverImageSrc)]

  return {
    src: coverImageSrc,
    ...previewImage,
  }
}

function getPageTags(block: Block, recordMap: ExtendedRecordMap) {
  return getPageProperty<string[]>('Tags', block, recordMap)?.filter((tag) => tag.length > 0) ?? []
}

function getTagColorMap(
  collectionSchema: CollectionPropertySchemaMap,
): Record<string, string | undefined> {
  const tagSchemaOptions =
    Object.values(collectionSchema).find((value) => value.name === 'Tags')?.options ?? []
  const tagColorMap: Record<string, string | undefined> = {}
  for (const option of tagSchemaOptions) tagColorMap[option.value] = option.color
  return tagColorMap
}

function getCollectionViewPageSort(recordMap: ExtendedRecordMap, collectionId: string) {
  const matchingViews = Object.values(recordMap.block)
    .map((box) => getBlockValue(box))
    .filter((block) => block?.type === 'collection_view' || block?.type === 'collection_view_page')
    .filter((block) => parsePageId(getBlockCollectionId(block, recordMap) ?? '') === collectionId)
    .flatMap((block) => block.view_ids)
    .map((id) => getBlockValue(recordMap.collection_view[id]))
    .toSorted((left, right) => Number(right?.type === 'gallery') - Number(left?.type === 'gallery'))

  for (const view of matchingViews) {
    if (!view || !('page_sort' in view)) continue
    const pageSort = pageSortIds.assert(view.page_sort)
    if (pageSort.length) return pageSort
  }
  return []
}

function sortHomePosts(posts: BlogPost[]) {
  const orderMap = new Map<string, number>(homePostOrder.map((slug, index) => [slug, index]))

  return posts.toSorted((left, right) => {
    const leftOrder = orderMap.get(left.url ?? '') ?? Number.POSITIVE_INFINITY
    const rightOrder = orderMap.get(right.url ?? '') ?? Number.POSITIVE_INFINITY
    if (leftOrder !== rightOrder) return leftOrder - rightOrder
    return left.title.localeCompare(right.title)
  })
}

function normalizeCollectionQuerySorts(recordMap: ExtendedRecordMap) {
  for (const [collectionId, queries] of Object.entries(recordMap.collection_query)) {
    const schema = getBlockValue(recordMap.collection[collectionId])?.schema ?? {}
    for (const [viewId, data] of Object.entries(queries)) {
      const view = getBlockValue(recordMap.collection_view[viewId])
      const query = view?.query2
      const querySort = query && 'sort' in query ? query.sort : undefined
      const sorts = querySort === undefined ? [] : collectionSorts.assert(querySort)
      if (!sorts.length) continue
      const compare = (left: string, right: string) =>
        compareCollectionBlocks(left, right, sorts, schema, recordMap)
      data.blockIds?.sort(compare)
      data.collection_group_results?.blockIds?.sort(compare)
      const uncategorized =
        'results:relation:uncategorized' in data
          ? data['results:relation:uncategorized']
          : undefined
      if (uncategorized !== undefined)
        relationQueryResult.assert(uncategorized).blockIds?.sort(compare)
    }
  }
}

function compareCollectionBlocks(
  leftId: string,
  rightId: string,
  sorts: CollectionSort[],
  schema: CollectionPropertySchemaMap,
  recordMap: ExtendedRecordMap,
) {
  const leftBlock = getBlockValue(recordMap.block[leftId])
  const rightBlock = getBlockValue(recordMap.block[rightId])
  if (!leftBlock || !rightBlock) return 0

  for (const sort of sorts) {
    const leftValue = getCollectionSortValue(leftBlock, sort.property, schema, recordMap)
    const rightValue = getCollectionSortValue(rightBlock, sort.property, schema, recordMap)
    const result = compareSortValues(leftValue, rightValue)
    if (result !== 0) return sort.direction === 'descending' ? -result : result
  }

  return 0
}

function getCollectionSortValue(
  block: Block,
  propertyId: string,
  schema: CollectionPropertySchemaMap,
  recordMap: ExtendedRecordMap,
) {
  const propertySchema = schema[propertyId]

  if (propertyId === 'title') return getBlockTitle(block, recordMap)
  if (propertySchema?.type === 'created_time') return block.created_time ?? 0
  if (propertySchema?.type === 'last_edited_time') return block.last_edited_time ?? 0

  const properties = objectProperties.assert(block.properties ?? {})
  const property = properties[propertyId]
  const text =
    property === undefined
      ? ''
      : richTextProperty
          .assert(property)
          .map(([text]) => text)
          .join('')
  if (propertySchema?.type === 'number') return Number.parseFloat(text) || 0
  if (propertySchema?.type === 'date') return Date.parse(text) || 0

  return text
}

function compareSortValues(left: string | number, right: string | number) {
  if (typeof left === 'number' && typeof right === 'number') return left - right
  return String(left).localeCompare(String(right), undefined, {
    numeric: true,
    sensitivity: 'base',
  })
}

function isSafeHref(href: string) {
  if (href.startsWith('/') || href.startsWith('#')) return true

  try {
    const url = new URL(href)
    return ['http:', 'https:', 'mailto:', 'tel:'].includes(url.protocol)
  } catch {
    return false
  }
}
