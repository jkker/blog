import { Link } from '#/components/Link'
import { PageIcon } from '#/components/PageIcon'
import { cn, resolveInternalHref } from '#/lib/utils'

import { navButtonClassName } from './nav-styles'

type Breadcrumb = {
  title: string
  icon: string | null
  url: string | null
}

export function NavBreadcrumbs({ breadcrumbs }: NavBreadcrumbs.Props) {
  const lastBreadcrumbIndex = breadcrumbs.length - 1

  return (
    <>
      {breadcrumbs.map((breadcrumb, index) => {
        const isCurrent = index === lastBreadcrumbIndex
        const { title, icon, url } = breadcrumb
        const href = resolveInternalHref(url)
        const itemClassName = isCurrent
          ? 'flex max-w-full items-center gap-1.5 overflow-hidden p-2 text-sm text-ellipsis whitespace-nowrap opacity-90 sm:justify-center'
          : 'flex items-center'
        const content = isCurrent ? (
          <>
            {icon ? (
              <PageIcon
                icon={icon}
                size={20}
                alt={icon}
                notionTheme="dark"
                className="h-5 w-5"
                emojiClassName="-ml-1 h-5 w-5"
              />
            ) : null}
            <span className="max-w-full overflow-hidden text-ellipsis">{title}</span>
          </>
        ) : (
          <Link
            href={href}
            className={cn(navButtonClassName, 'w-full flex-nowrap justify-start whitespace-nowrap')}
            title={title}
          >
            {title}
          </Link>
        )

        return (
          <li
            key={`${title}-${index}`}
            className={itemClassName}
            title={isCurrent ? title : undefined}
          >
            {content}
          </li>
        )
      })}
    </>
  )
}

export namespace NavBreadcrumbs {
  export interface Props {
    breadcrumbs: readonly Breadcrumb[]
  }
}
