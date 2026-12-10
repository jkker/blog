import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { parsePageId } from 'notion-utils'

import { ArticleToolbar } from '#/app/[pageId]/_components/ArticleToolbar'
import { NotionPage } from '#/app/[pageId]/_components/NotionPage'
import { ContentFrame } from '#/app/_components/ContentFrame'
import { NavBreadcrumbs } from '#/app/_components/NavBreadcrumbs'
import { PageHeader } from '#/app/_components/PageHeader'
import { SiteChrome } from '#/app/_components/SiteChrome'
import { getDynamicPageData, renderBlogDescriptionHtml } from '#/lib/notion/page-data'
import { getSiteMap } from '#/lib/notion/site-map'
import { trimSlashes } from '#/lib/utils'
import { pageUrlOverrides, rootNotionPageId } from '#/site.config'

export const dynamicParams = false

type DynamicNotionPageParams = { pageId: string }
type DynamicNotionPageProps = { params: Promise<DynamicNotionPageParams> }

export async function generateStaticParams() {
  const { canonicalPageMap } = await getSiteMap()
  const ids = new Set([
    rootNotionPageId,
    ...Object.values(pageUrlOverrides),
    ...Object.values(canonicalPageMap),
  ])
  return [
    ...new Set([
      ...Array.from(ids, (id) => id.replaceAll('-', '')),
      ...Array.from(ids, (id) => parsePageId(id)).filter((id) => id != null),
      ...Object.keys(pageUrlOverrides).map(trimSlashes),
      ...Object.keys(canonicalPageMap),
    ]),
  ]
    .filter(Boolean)
    .map((pageId) => ({ pageId }))
}

export async function generateMetadata({ params }: DynamicNotionPageProps): Promise<Metadata> {
  const { pageId } = await params

  const page = await getDynamicPageData(pageId)
  if (!page) return {}
  const { title, description, canonicalPageUrl, socialImage } = page
  const socialImages = socialImage ? [socialImage] : undefined

  return {
    title,
    description,
    alternates: {
      canonical: canonicalPageUrl,
    },
    openGraph: {
      title,
      description,
      url: canonicalPageUrl,
      images: socialImages,
    },
    twitter: {
      card: socialImages ? 'summary_large_image' : 'summary',
      title,
      description,
      images: socialImages,
    },
  }
}

export default async function DynamicNotionPage({ params }: DynamicNotionPageProps) {
  const { pageId } = await params

  const props = await getDynamicPageData(pageId)

  if (!props) notFound()
  const {
    breadcrumbs,
    coverImage,
    title,
    date,
    readingTime,
    tags,
    description,
    tableOfContent,
    noBg,
    recordMap,
    site,
  } = props

  return (
    <SiteChrome
      breadcrumbs={<NavBreadcrumbs breadcrumbs={breadcrumbs} />}
      header={
        <PageHeader
          coverImage={coverImage}
          title={title}
          date={date}
          readingTime={readingTime}
          tags={tags}
          description={
            <span dangerouslySetInnerHTML={{ __html: renderBlogDescriptionHtml(description) }} />
          }
        />
      }
      toolbar={<ArticleToolbar tableOfContent={tableOfContent} />}
    >
      <ContentFrame
        className="mx-auto max-w-5xl rounded-2xl bg-white p-4 lg:items-start lg:gap-4 lg:rounded-none lg:bg-transparent dark:bg-gray-900 lg:dark:bg-transparent"
        as="div"
      >
        <NotionPage
          pageId={props.pageId}
          contentHeading={title}
          noBg={noBg}
          recordMap={recordMap}
          site={site}
          tableOfContent={tableOfContent}
        />
      </ContentFrame>
    </SiteChrome>
  )
}
