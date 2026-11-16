import { ContentFrame } from '#/app/_components/ContentFrame'
import { PageHeader } from '#/app/_components/PageHeader'
import { SiteChrome } from '#/app/_components/SiteChrome'
import { cn } from '#/lib/utils'

type RouteStatusPageAlignment = NonNullable<RouteStatusPage.Props['align']>

const routeStatusPanelClassName = cn(
  'max-w-3xl rounded-panel bg-white p-4 text-gray-900 shadow-md',
  'dark:bg-gray-800 dark:text-gray-100',
)

const routeStatusAlignmentClassNames = {
  start: {
    section: '',
    title: 'mb-2',
  },
  center: {
    section: 'mx-auto text-center',
    title: 'mb-3',
  },
} satisfies Record<RouteStatusPageAlignment, { section: string; title: string }>

export function RouteStatusPage({
  coverImage,
  headerTitle,
  title,
  align = 'start',
  children,
  media,
}: RouteStatusPage.Props) {
  const alignmentClassNames = routeStatusAlignmentClassNames[align]

  return (
    <SiteChrome header={<PageHeader title={headerTitle} coverImage={coverImage} />}>
      <ContentFrame>
        <section className={cn(routeStatusPanelClassName, alignmentClassNames.section)}>
          <h2 className={cn('text-2xl font-bold', alignmentClassNames.title)}>{title}</h2>
          {children}
          {media}
        </section>
      </ContentFrame>
    </SiteChrome>
  )
}

export namespace RouteStatusPage {
  export interface Props {
    coverImage: string
    headerTitle: string
    title: string
    align?: 'start' | 'center'
    children: React.ReactNode
    media?: React.ReactNode
  }
}
