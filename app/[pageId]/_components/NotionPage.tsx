'use client'

import dynamic from 'next/dynamic'
import NextImage from 'next/image'
import type { Block, EquationBlock } from 'notion-types'
import { Fragment, isValidElement, useState, useSyncExternalStore } from 'react'
import type ReactModal from 'react-modal'
import type { Property as CollectionProperty } from 'react-notion-x/third-party/collection'
import type { Pdf as PdfComponent } from 'react-notion-x/third-party/pdf'

import { Link } from '#/components/Link'
import { isAbsoluteHttpUrl } from '#/lib/http-url'
import { mapImageUrl } from '#/lib/notion/media'
import { mapPageUrl } from '#/lib/notion/url'
import type { ExtendedRecordMap, Site } from '#/lib/types'
import { cn } from '#/lib/utils'
import { defaultPageCover } from '#/site.config'

import { ShikiCode } from './ShikiCode'
import { TableOfContent } from './TableOfContent'
/* eslint-disable @next/next/no-img-element */
type NotionImageProps = React.ComponentProps<typeof NextImage>

function NotionImage(props: NotionImageProps) {
  const src = typeof props.src === 'string' ? props.src : ''
  const [failedImage, setFailedImage] = useState<{ src: string; inLink: boolean } | null>(null)
  const animated = src.toLowerCase().includes('.gif') || src.includes('media.giphy.com')
  const optimizeImage =
    !isAbsoluteHttpUrl(src) ||
    /^https:\/\/(?:app\.notion\.com|www\.notion\.so|notion\.so)\/image\//.test(src)

  if (failedImage?.src === src)
    return (
      <span className="block rounded border border-gray-300 p-4 text-sm dark:border-gray-600">
        {props.alt || 'Notion image'} — image unavailable.{' '}
        {!failedImage.inLink && (
          <a href={src} target="_blank" rel="noopener noreferrer" className="underline">
            Open original image
          </a>
        )}
      </span>
    )

  function handleImageError(event: React.SyntheticEvent<HTMLImageElement>) {
    setFailedImage({ src, inLink: Boolean(event.currentTarget.closest('a')) })
    props.onError?.(event)
  }

  function checkImage(image: HTMLImageElement | null) {
    // An SSR image can fail before React attaches its error listener.
    if (image?.complete && image.currentSrc && image.naturalWidth === 0)
      setFailedImage({ src, inLink: Boolean(image.closest('a')) })
  }

  // Arbitrary external hosts load directly; only local/Notion-proxy images use the optimizer.
  // Fill images from Notion can have no aspect ratio or height on their parent.
  // Let intrinsic browser sizing keep those assets in the document flow.
  if (!optimizeImage || props.fill || !props.width || !props.height)
    return (
      <img
        ref={checkImage}
        src={src}
        alt={props.alt}
        width={props.width}
        height={props.height}
        className={props.className}
        style={{ ...props.style, position: 'static', width: '100%', height: 'auto' }}
        loading={props.priority ? 'eager' : 'lazy'}
        decoding="async"
        onLoad={props.onLoad}
        onError={handleImageError}
      />
    )

  return (
    <NextImage
      {...props}
      ref={checkImage}
      quality={props.quality ?? 70}
      sizes={props.sizes ?? '(max-width: 1024px) calc(100vw - 4rem), 768px'}
      unoptimized={props.unoptimized || animated || src.startsWith('/_next/image?')}
      onError={handleImageError}
    />
  )
}
/* eslint-enable @next/next/no-img-element */

const NotionRenderer = dynamic(() =>
  import('react-notion-x').then(({ NotionRenderer }) => NotionRenderer),
)

const Collection = dynamic(() =>
  import('react-notion-x/third-party/collection').then((module) => module.Collection),
)

type DynamicEquationProps = Omit<
  React.ComponentProps<'span'>,
  'aria-label' | 'children' | 'dangerouslySetInnerHTML' | 'role'
> & {
  block: EquationBlock
  math?: string
  inline?: boolean
}

const DynamicEquation = dynamic<DynamicEquationProps>(async () => {
  const [{ default: katex }, { getBlockTitle }, { useNotionContext }] = await Promise.all([
    import('katex'),
    import('notion-utils'),
    import('react-notion-x'),
  ])

  return function DynamicEquation({
    block,
    math,
    inline = false,
    className,
    ...properties
  }: DynamicEquationProps) {
    const { recordMap } = useNotionContext()
    const equation = math || getBlockTitle(block, recordMap)

    if (!equation) return null

    return (
      <span
        {...properties}
        role="img"
        tabIndex={inline ? undefined : 0}
        aria-label={`Equation: ${equation}`}
        className={cn(
          'notion-equation',
          inline ? 'notion-equation-inline' : 'notion-equation-block',
          className,
        )}
        dangerouslySetInnerHTML={{
          __html: katex.renderToString(equation, {
            displayMode: !inline,
            strict: false,
            throwOnError: false,
          }),
        }}
      />
    )
  }
})

const Modal = dynamic<ReactModal.Props>(
  () => import('react-notion-x/third-party/modal').then((module) => module.Modal),
  {
    ssr: false,
  },
)

const emptySubscribe = () => () => {}

function NotionPdf({ file }: React.ComponentProps<typeof PdfComponent>) {
  // The renderer omits PDF content on the server; keep the hydration render empty too.
  const hydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  )
  if (!hydrated) return null
  if (!isAbsoluteHttpUrl(file)) return <p>PDF unavailable.</p>
  return (
    <div
      data-notion-pdf-preview
      className="w-full bg-white p-2 text-gray-900 dark:bg-gray-800 dark:text-gray-100"
    >
      <object
        data={file}
        type="application/pdf"
        aria-label="PDF document"
        tabIndex={0}
        className="h-[70vh] min-h-96 w-full"
      >
        <p>PDF preview unavailable. Use the link below to open the document.</p>
      </object>
      <a href={file} target="_blank" rel="noopener noreferrer" className="underline">
        Open PDF in a new tab
      </a>
    </div>
  )
}

function mapRenderedImageUrl(url: string | undefined, block: Block) {
  const mapped = mapImageUrl(url, block)
  if (!mapped?.startsWith('https://app.notion.com/image/') || mapped.toLowerCase().includes('.gif'))
    return mapped
  return `/_next/image?url=${encodeURIComponent(mapped)}&w=1920&q=75`
}

function NotionLink({ children, href, ...props }: React.ComponentProps<typeof Link>) {
  const text =
    isValidElement<{ children?: React.ReactNode }>(children) && children.type === Fragment
      ? children.props.children
      : children
  const destination =
    typeof href === 'string' && typeof text === 'string' && /^click here$/i.test(text.trim())
      ? URL.parse(href)
      : null
  const label = destination?.hostname
    ? ['www.youtube.com', 'youtube.com', 'youtu.be'].includes(destination.hostname)
      ? 'Watch the linked YouTube video'
      : `Visit ${destination.hostname.replace(/^www\./, '')}`
    : children
  return (
    <Link target="_blank" rel="noopener noreferrer" {...props} href={href}>
      {label}
    </Link>
  )
}

function timestampFormatter(timeZone?: string) {
  const date = new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone,
  })
  const time = new Intl.DateTimeFormat('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
    timeZone,
  })
  return (value: number) => `${date.format(value)} ${time.format(value)}`
}

const formatLocalTimestamp = timestampFormatter()
const formatServerTimestamp = timestampFormatter('UTC')

function NotionTimestamp({ value }: { value: number }) {
  const hydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  )
  return (
    <time dateTime={new Date(value).toISOString()}>
      {hydrated ? formatLocalTimestamp(value) : formatServerTimestamp(value)}
    </time>
  )
}

const notionRendererComponents = {
  propertyCreatedTimeValue: ({ block }: React.ComponentProps<typeof CollectionProperty>) =>
    block ? <NotionTimestamp value={block.created_time} /> : null,
  propertyLastEditedTimeValue: ({ block }: React.ComponentProps<typeof CollectionProperty>) =>
    block ? <NotionTimestamp value={block.last_edited_time} /> : null,
  Link: NotionLink,
  nextImage: NotionImage,
  nextLink: Link,
  Code: ShikiCode,
  Collection,
  Equation: DynamicEquation,
  Pdf: NotionPdf,
  Modal,
}

export function NotionPage({
  pageId,
  contentHeading,
  tableOfContent,
  recordMap,
  site,
  noBg,
}: NotionPage.Props) {
  if (!recordMap || !site) return null

  const siteMapPageUrl = mapPageUrl(site, recordMap)
  return (
    <>
      <div className="flex w-full max-w-full min-w-0 flex-col lg:max-w-[739px] lg:flex-1 lg:gap-4">
        <NotionRenderer
          blockId={pageId}
          components={notionRendererComponents}
          recordMap={recordMap}
          rootPageId={site.rootNotionPageId}
          rootDomain={site.domain}
          previewImages={!!recordMap.preview_images}
          forceCustomImages
          showCollectionViewDropdown={false}
          showTableOfContents={false}
          mapPageUrl={siteMapPageUrl}
          mapImageUrl={mapRenderedImageUrl}
          pageHeader={<h2 className="sr-only">{contentHeading} content</h2>}
          defaultPageCover={defaultPageCover}
          className={cn(
            'w-full min-w-0 overflow-hidden rounded has-[.notion-collection]:overflow-visible',
            !noBg && 'lg:bg-white lg:p-4 lg:shadow-md lg:dark:bg-gray-800',
          )}
        />
      </div>
      {tableOfContent.length > 0 && (
        <TableOfContent tableOfContent={tableOfContent} variant="desktop" />
      )}
    </>
  )
}

export namespace NotionPage {
  export interface Props {
    pageId: string
    /**
     * Provides an accessible heading for the rendered Notion content without duplicating the visible page title.
     */
    contentHeading: string

    recordMap?: ExtendedRecordMap
    site?: Site
    tableOfContent: readonly TableOfContent.Item[]

    /**
     * Skips the framed article background when the source page already manages its own presentation.
     */
    noBg: boolean
  }
}
