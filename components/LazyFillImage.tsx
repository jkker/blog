'use client'

import { useRef } from 'react'

import { useIntersectionVisibility } from '../hooks/useIntersectionVisibility'

type LazyFillImageProps = Omit<React.ComponentProps<'img'>, 'ref'> & {
  priority?: boolean
  rootMargin?: string
}

export function LazyFillImage({
  className,
  priority = false,
  rootMargin = '120px 0px',
  ...imageProps
}: LazyFillImageProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const isVisible = useIntersectionVisibility({
    forceVisible: priority,
    rootMargin,
    targetRef: containerRef,
  })

  return (
    <div ref={containerRef} className="absolute inset-0">
      {isVisible ? (
        /* eslint-disable-next-line @next/next/no-img-element -- getImageProps on the server preserves Next image URLs/srcSet while this client shell only defers mounting */
        <img {...imageProps} className={className} />
      ) : null}
    </div>
  )
}
