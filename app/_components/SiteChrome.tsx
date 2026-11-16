import { NavBar } from '#/app/layout-nav'
import { IconButtonGroup } from '#/components/IconButton'
import type { NavigationLink } from '#/lib/types'
import { cn } from '#/lib/utils'
import { navigationLinks as defaultNavigationLinks } from '#/site.config'

import { SiteFooter } from './SiteFooter'
import { toolbarGroupClassName } from './toolbar-styles'
import { ToolbarBaseActions } from './ToolbarBaseActions'

const defaultToolbar = (
  <IconButtonGroup orientation="vertical" className={toolbarGroupClassName}>
    <ToolbarBaseActions />
  </IconButtonGroup>
)

export function SiteChrome({
  breadcrumbs,
  children,
  className,
  header,
  navigationLinks = defaultNavigationLinks,
  toolbar = defaultToolbar,
  ...properties
}: SiteChrome.Props) {
  return (
    <div
      {...properties}
      className={cn('flex min-h-screen w-full flex-col items-center justify-center', className)}
    >
      <NavBar breadcrumbs={breadcrumbs} navigationLinks={navigationLinks} />
      {header}
      {children}
      <SiteFooter />
      {toolbar}
    </div>
  )
}

export namespace SiteChrome {
  export interface Props extends React.ComponentProps<'div'> {
    breadcrumbs?: React.ReactNode
    children: React.ReactNode
    header: React.ReactNode
    navigationLinks?: readonly NavigationLink[]
    toolbar?: React.ReactNode
  }
}
