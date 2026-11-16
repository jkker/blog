'use client'

import { ListCheck, X } from 'lucide-react'
import { useState } from 'react'

import { toolbarButtonClassName, toolbarGroupClassName } from '#/app/_components/toolbar-styles'
import { ToolbarBaseActions } from '#/app/_components/ToolbarBaseActions'
import { IconButtonGroup, IconButtonToggle } from '#/components/IconButton'
import { cn } from '#/lib/utils'

import { ReadingProgressBar } from './ReadingProgressBar'
import { TableOfContent } from './TableOfContent'

type ArticleToolbarProps = {
  tableOfContent: readonly TableOfContent.Item[]
}

export function ArticleToolbar({ tableOfContent }: ArticleToolbarProps) {
  const [isMobileTocVisible, setIsMobileTocVisible] = useState(false)
  const hasToc = tableOfContent.length > 0
  const isMobileTocOpen = hasToc && isMobileTocVisible

  return (
    <>
      <ReadingProgressBar />
      {isMobileTocOpen ? (
        <>
          <button
            type="button"
            aria-label="Dismiss table of content"
            className="fixed inset-0 z-10 cursor-default bg-transparent lg:hidden"
            onClick={() => setIsMobileTocVisible(false)}
          />
          <TableOfContent tableOfContent={tableOfContent} variant="mobile" visible />
        </>
      ) : null}
      <IconButtonGroup orientation="vertical" className={toolbarGroupClassName}>
        <ToolbarBaseActions>
          {hasToc && (
            <IconButtonToggle
              className={cn(toolbarButtonClassName, 'lg:hidden')}
              pressed={isMobileTocOpen}
              activeLabel="Hide table of content"
              inactiveLabel="Show table of content"
              activeIcon={<X size={18} />}
              inactiveIcon={<ListCheck size={18} />}
              aria-expanded={isMobileTocOpen}
              onClick={() => setIsMobileTocVisible((value) => !value)}
            />
          )}
        </ToolbarBaseActions>
      </IconButtonGroup>
      {isMobileTocOpen ? <div aria-hidden className="h-px lg:hidden" /> : null}
    </>
  )
}
