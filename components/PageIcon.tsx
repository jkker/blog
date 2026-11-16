import Image from 'next/image'

import { isAbsoluteHttpUrl } from '#/lib/http-url'
import { cn } from '#/lib/utils'

type PageIconProps = {
  icon: string
  size: number
  className?: string
  notionTheme?: 'auto' | 'dark'
  alt?: string
  emojiClassName?: string
}

export function PageIcon({
  icon,
  size,
  className,
  notionTheme = 'auto',
  alt = '',
  emojiClassName,
}: PageIconProps) {
  const imageProps = {
    alt,
    height: size,
    width: size,
  }
  const notionIconUrl = icon.startsWith('/icons') ? `https://www.notion.so${icon}` : null
  const resolvedImageSrc = notionIconUrl
    ? notionTheme === 'dark'
      ? `${notionIconUrl}?mode=dark`
      : null
    : isAbsoluteHttpUrl(icon)
      ? icon
      : null

  if (resolvedImageSrc)
    return (
      <Image
        {...imageProps}
        src={resolvedImageSrc}
        className={className}
        unoptimized={Boolean(notionIconUrl)}
      />
    )

  if (notionIconUrl)
    return (
      <span className={cn('relative inline-block shrink-0', className)}>
        {[
          { src: notionIconUrl, className: 'block h-full w-full dark:hidden' },
          { src: `${notionIconUrl}?mode=dark`, className: 'hidden h-full w-full dark:block' },
        ].map(({ src, className: imageClassName }) => (
          <Image
            key={src}
            {...imageProps}
            src={src}
            className={cn(imageClassName, className)}
            unoptimized
          />
        ))}
      </span>
    )

  return (
    <span className={cn('flex items-center justify-center', emojiClassName, className)}>
      {icon}
    </span>
  )
}
