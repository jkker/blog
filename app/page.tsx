import { cva, type VariantProps } from 'class-variance-authority'
import type { Metadata } from 'next'
import { getImageProps } from 'next/image'

import { ContentFrame } from '#/app/_components/ContentFrame'
import { PageHeader } from '#/app/_components/PageHeader'
import { SiteChrome } from '#/app/_components/SiteChrome'
import { LazyFillImage } from '#/components/LazyFillImage'
import { Link } from '#/components/Link'
import { PageIcon } from '#/components/PageIcon'
import { getImageDimensions } from '#/lib/image-dimensions.server'
import { getHomePageData, type BlogPost } from '#/lib/notion/page-data'
import { formatShortDate, resolveInternalHref } from '#/lib/utils'
import { description, name } from '#/site.config'

export const revalidate = 3600

export const metadata: Metadata = {
  title: name,
  description,
  alternates: {
    canonical: '/',
  },
}

export default async function HomePage() {
  const { title, description: pageDescription, coverImage, postList } = await getHomePageData()

  return (
    <SiteChrome
      header={<PageHeader title={title} description={pageDescription} coverImage={coverImage} />}
    >
      <ContentFrame>
        <div className="mx-auto w-full max-w-[992px] space-y-4 pb-0.5 lg:space-y-8">
          {postList.map((post) => (
            <BlogPostCard key={post.id} {...post} />
          ))}
        </div>
      </ContentFrame>
    </SiteChrome>
  )
}

function BlogPostCard({ date, descriptionHtml, url, title, tags, coverImage, icon }: BlogPost) {
  const href = resolveInternalHref(url)
  const coverDimensions = getImageDimensions(coverImage)

  return (
    <article className="group relative flex w-full flex-col-reverse justify-between overflow-hidden rounded-xl border border-gray-200 bg-white shadow-md transition duration-300 hover:shadow-lg active:shadow-none lg:flex-row dark:border-gray-700 dark:bg-gray-800 dark:hover:shadow-black/40">
      <Link
        href={href}
        aria-label={title}
        className="absolute inset-0 z-0 rounded-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600"
      />
      <div className="pointer-events-none relative z-10 flex w-full flex-col p-4 lg:p-8">
        <header className="flex cursor-pointer items-center gap-1 font-sans text-gray-700 transition-colors group-hover:text-primary-400 lg:gap-1.5 dark:text-gray-100 dark:group-hover:text-primary-500">
          {icon && (
            <PageIcon
              icon={icon}
              size={28}
              alt=""
              className="h-6 w-6 shrink-0 lg:h-7 lg:w-7"
              emojiClassName="-ml-1 shrink-0"
            />
          )}
          <h2 className="line-clamp-2 text-xl leading-tight lg:text-2xl">{title}</h2>
        </header>

        <time className="mt-2 flex flex-wrap items-center justify-start text-gray-500 dark:text-gray-300">
          {formatShortDate(date)}
        </time>

        <div
          data-blog-description
          className="my-4 line-clamp-5 shrink-0 text-sm leading-7 text-gray-700 lg:line-clamp-4 dark:text-gray-200"
          dangerouslySetInnerHTML={{ __html: descriptionHtml }}
        />

        <div className="flex max-w-full flex-wrap justify-start gap-1.5">
          {tags.map((tag) => {
            const color = isTagColor(tag.color) ? tag.color : 'gray'

            return (
              <span key={tag.name} data-blog-tag className={tagVariants({ color })}>
                <span className="truncate">{tag.name}</span>
              </span>
            )
          })}
        </div>
      </div>
      <div className="pointer-events-none relative z-10 block aspect-video w-full cursor-pointer overflow-hidden duration-200 lg:aspect-auto lg:h-64">
        <LazyFillImage
          {...getImageProps({
            src: coverImage.src,
            alt: title,
            width: coverDimensions.width,
            height: coverDimensions.height,
            quality: 75,
            sizes: blogPostCoverImageSizes,
            unoptimized: coverImage.unoptimized,
          }).props}
          className="absolute inset-0 h-full w-full object-cover"
        />
      </div>
    </article>
  )
}

const blogPostCoverImageSizes = '(min-width: 1024px) 480px, calc(100vw - 2rem)'
const grayTagColorClassName =
  'border-gray-200 bg-gray-100 text-gray-900 dark:border-gray-400/30 dark:bg-gray-400/15 dark:text-gray-100'

const tagColorClassNames = {
  blue: 'border-blue-200 bg-blue-50 text-blue-900 dark:border-blue-400/30 dark:bg-blue-400/15 dark:text-blue-100',
  brown:
    'border-stone-200 bg-stone-100 text-stone-900 dark:border-stone-300/30 dark:bg-stone-300/15 dark:text-stone-100',
  default: grayTagColorClassName,
  gray: grayTagColorClassName,
  green:
    'border-emerald-200 bg-emerald-50 text-emerald-950 dark:border-emerald-300/30 dark:bg-emerald-300/15 dark:text-emerald-100',
  orange:
    'border-orange-200 bg-orange-50 text-orange-950 dark:border-orange-300/30 dark:bg-orange-300/15 dark:text-orange-100',
  pink: 'border-pink-200 bg-pink-50 text-pink-950 dark:border-pink-300/30 dark:bg-pink-300/15 dark:text-pink-100',
  purple:
    'border-purple-200 bg-purple-50 text-purple-950 dark:border-purple-300/30 dark:bg-purple-300/15 dark:text-purple-100',
  red: 'border-red-200 bg-red-50 text-red-950 dark:border-red-300/30 dark:bg-red-300/15 dark:text-red-100',
  yellow:
    'border-yellow-200 bg-yellow-50 text-yellow-950 dark:border-yellow-300/30 dark:bg-yellow-300/15 dark:text-yellow-100',
} satisfies Record<string, string>

const tagVariants = cva(
  'inline-flex max-w-full items-center rounded-chip border px-2 py-0.5 text-xs leading-5 font-medium whitespace-nowrap transition-colors',
  {
    variants: {
      color: tagColorClassNames,
    },
    defaultVariants: {
      color: 'gray',
    },
  },
)

function isTagColor(
  color: string | undefined,
): color is NonNullable<VariantProps<typeof tagVariants>['color']> {
  return typeof color === 'string' && color in tagColorClassNames
}
