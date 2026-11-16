'use client'

import { useState } from 'react'

import { useWindowRafUpdate } from '#/hooks/useWindowRafUpdate'
import { cn } from '#/lib/utils'

export function ReadingProgressBar({ className, ...properties }: React.ComponentProps<'div'>) {
  const [progress, setProgress] = useState(0)

  function updateProgress() {
    const scrollableHeight = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
    const nextProgress = Math.min(1, Math.max(0, window.scrollY / scrollableHeight))

    setProgress((currentProgress) =>
      Math.abs(currentProgress - nextProgress) < 0.001 ? currentProgress : nextProgress,
    )
  }

  useWindowRafUpdate(updateProgress)

  return (
    <div
      {...properties}
      role="progressbar"
      aria-label="Reading progress"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(progress * 100)}
      className={cn(
        'fixed top-0 left-0 z-60 h-0.5 w-full overflow-hidden bg-gray-900/10 dark:bg-white/10',
        className,
      )}
    >
      <div
        className="h-full origin-left bg-primary-500 transition-transform duration-100 ease-linear dark:bg-primary-400"
        style={{ transform: `scaleX(${progress})` }}
      />
    </div>
  )
}
