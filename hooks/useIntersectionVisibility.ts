'use client'

import { useEffect, useState } from 'react'

type UseIntersectionVisibilityOptions = {
  disabled?: boolean
  forceVisible?: boolean
  rootMargin?: string
  targetRef: React.RefObject<Element | null>
  fallbackTargetRef?: React.RefObject<Element | null>
}

export function useIntersectionVisibility({
  disabled = false,
  forceVisible = false,
  rootMargin = '0px',
  targetRef,
  fallbackTargetRef,
}: UseIntersectionVisibilityOptions) {
  const [hasIntersected, setHasIntersected] = useState(forceVisible)
  const isVisible = forceVisible || hasIntersected

  useEffect(() => {
    const target = targetRef.current ?? fallbackTargetRef?.current
    if (disabled || isVisible || !target) return undefined
    if (typeof IntersectionObserver === 'undefined') {
      const frame = window.requestAnimationFrame(() => setHasIntersected(true))
      return () => window.cancelAnimationFrame(frame)
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return
        setHasIntersected(true)
        observer.disconnect()
      },
      { rootMargin },
    )

    observer.observe(target)
    return () => observer.disconnect()
  }, [disabled, fallbackTargetRef, isVisible, rootMargin, targetRef])

  return isVisible
}
