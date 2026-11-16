import { Calendar, Clock } from 'lucide-react'
import Image, { getImageProps } from 'next/image'

import defaultCoverImage from '#/lib/default-cover-image'
import { getImageDimensions } from '#/lib/image-dimensions.server'
import type { CoverImage as NotionCoverImage } from '#/lib/notion/page-data'
import type { ReadingTimeMetadata } from '#/lib/reading-time'
import { cn, formatShortDate } from '#/lib/utils'

const headerCoverImageAlt = 'Page cover image'
const headerTagClassName =
  'rounded-chip bg-gray-500/50 px-2 py-0.5 whitespace-nowrap text-white [backdrop-filter:blur(20px)_saturate(180%)] [-webkit-backdrop-filter:blur(20px)_saturate(180%)]'
const headerContentWrapperStyle = {
  height: 'calc(100% - 48px)',
} satisfies React.CSSProperties
const readingMinutesFormatter = new Intl.NumberFormat(undefined, {
  unit: 'minute',
  style: 'unit',
  unitDisplay: 'short',
})

type HeaderMetaItem = {
  key: string
  icon: React.ReactNode
  title?: string
  content: React.ReactNode
}

export function PageHeader({
  coverImage = defaultCoverImage,
  title,
  date,
  tags,
  readingTime,
  description,
  className,
  ...properties
}: PageHeader.Props) {
  let resolvedCoverImage: {
    src: string
    width?: number
    height?: number
    sizes?: string
    unoptimized?: boolean
    blurDataURL?: string
    mobileSrc?: string
    mobileWidth?: number
    mobileHeight?: number
  }

  if (typeof coverImage === 'string') resolvedCoverImage = { src: coverImage }
  else {
    const coverImageDimensions = getImageDimensions(coverImage)

    resolvedCoverImage = {
      ...coverImage,
      width: coverImageDimensions.width,
      height: coverImageDimensions.height,
      blurDataURL: coverImage.blurDataURL || coverImage.dataURIBase64,
    }
  }
  const imageSizes = resolvedCoverImage.sizes ?? '100vw'
  const resolvedWidth = resolvedCoverImage.width ?? resolvedCoverImage.mobileWidth ?? 1280
  const resolvedHeight = resolvedCoverImage.height ?? resolvedCoverImage.mobileHeight ?? 720
  const commonCoverImageProps = {
    alt: headerCoverImageAlt,
    fetchPriority: 'high' as const,
    quality: 70,
    sizes: imageSizes,
    unoptimized: resolvedCoverImage.unoptimized,
  }
  const responsiveCover = resolvedCoverImage.mobileSrc
    ? {
        mobile: getImageProps({
          ...commonCoverImageProps,
          src: resolvedCoverImage.mobileSrc,
          width: resolvedCoverImage.mobileWidth ?? resolvedWidth,
          height: resolvedCoverImage.mobileHeight ?? resolvedHeight,
        }).props,
        desktop: getImageProps({
          ...commonCoverImageProps,
          src: resolvedCoverImage.src,
          width: resolvedWidth,
          height: resolvedHeight,
          loading: 'eager',
        }).props,
      }
    : null
  const headerMetaItems: HeaderMetaItem[] = [
    ...(date
      ? [
          {
            key: 'date',
            icon: <Calendar size={18} />,
            content: <time>{formatShortDate(date)}</time>,
          },
        ]
      : []),
    ...(readingTime && readingTime.minutes > 0
      ? [
          {
            key: 'reading-time',
            icon: <Clock size={18} />,
            title: `${readingTime.wordCount} words, ${readingTime.codeLineCount} code lines, ${readingTime.visualCount} visuals`,
            content: readingMinutesFormatter.format(
              Math.max(Math.round(readingTime.wordCount / 225), readingTime.minutes),
            ),
          },
        ]
      : []),
  ]
  const resolvedTags = tags ?? []
  const hasTags = resolvedTags.length > 0
  const hasHeaderMetaItems = headerMetaItems.length > 0

  return (
    <header {...properties} className={cn('relative h-70 w-full bg-gray-900 sm:h-80', className)}>
      {!responsiveCover ? (
        <Image
          src={resolvedCoverImage.src}
          {...commonCoverImageProps}
          blurDataURL={resolvedCoverImage.blurDataURL}
          placeholder={resolvedCoverImage.blurDataURL ? 'blur' : 'empty'}
          fill
          preload
          className="object-cover"
        />
      ) : (
        <>
          <link
            rel="preload"
            as="image"
            href={responsiveCover.mobile.src}
            imageSrcSet={responsiveCover.mobile.srcSet}
            imageSizes={responsiveCover.mobile.sizes}
            media="(max-width: 639px)"
            fetchPriority="high"
          />
          <link
            rel="preload"
            as="image"
            href={responsiveCover.desktop.src}
            imageSrcSet={responsiveCover.desktop.srcSet}
            imageSizes={responsiveCover.desktop.sizes}
            media="(min-width: 640px)"
            fetchPriority="high"
          />
          <picture className="contents">
            <source
              media="(max-width: 639px)"
              srcSet={responsiveCover.mobile.srcSet ?? responsiveCover.mobile.src}
            />
            <img
              {...responsiveCover.desktop}
              className="absolute inset-0 h-full w-full object-cover"
            />
          </picture>
        </>
      )}
      <div className="absolute inset-0 bg-black/30" />
      <div
        className="absolute top-10 left-0 z-10 flex w-full flex-col items-center justify-center gap-0.5 px-4 pb-5 md:gap-1 md:pb-0"
        style={headerContentWrapperStyle}
      >
        <div className="flex w-full max-w-240 min-w-0 flex-col items-center justify-center gap-2 md:gap-2">
          <h1 className="mb-1 max-w-full text-left text-3xl font-bold wrap-break-word text-white md:text-4xl lg:text-center">
            {title}
          </h1>
          {description ? (
            <div className="mb-2 line-clamp-3 w-full text-left text-sm text-white md:text-base lg:text-center [&_a]:text-white [&_a:hover]:text-gray-200 [&_code]:bg-black/30 [&_code]:text-white">
              {description}
            </div>
          ) : null}
          {(hasTags || hasHeaderMetaItems) && (
            <div
              className={cn(
                'flex w-full flex-wrap gap-2',
                hasTags ? 'justify-between' : 'justify-center',
              )}
            >
              {hasTags ? (
                <ul className="flex items-center gap-2 text-sm md:text-base">
                  {resolvedTags.map((tag) => (
                    <li key={tag} className={headerTagClassName}>
                      {tag}
                    </li>
                  ))}
                </ul>
              ) : null}
              {hasHeaderMetaItems ? (
                <ul className="flex justify-center gap-2">
                  {headerMetaItems.map((item) => (
                    <li
                      key={item.key}
                      className="mx-0.5 flex items-center gap-1 whitespace-nowrap text-white"
                      title={item.title}
                    >
                      {item.icon}
                      {item.content}
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          )}
        </div>
      </div>
    </header>
  )
}

export namespace PageHeader {
  export type CoverImage = NotionCoverImage | string

  export interface Props extends Omit<React.ComponentProps<'header'>, 'children' | 'title'> {
    coverImage?: CoverImage
    title?: string
    description?: React.ReactNode
    date?: string | number
    tags?: readonly string[]
    readingTime?: ReadingTimeMetadata
  }
}
