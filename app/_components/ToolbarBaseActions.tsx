import { ArrowUp } from 'lucide-react'

import { ThemeToggleButton } from '#/app/_components/ThemeToggleButton'
import { IconLinkButton } from '#/components/IconButton'

import { toolbarButtonClassName } from './toolbar-styles'

export function ToolbarBaseActions({ children }: ToolbarBaseActions.Props) {
  return (
    <>
      <ThemeToggleButton className={toolbarButtonClassName} />
      {children}
      <IconLinkButton
        href="#site-nav"
        className={toolbarButtonClassName}
        label="Go to top"
        icon={<ArrowUp size={18} />}
      />
    </>
  )
}

export namespace ToolbarBaseActions {
  export interface Props {
    children?: React.ReactNode
  }
}
