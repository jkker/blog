import type { Metadata } from 'next'
import Image from 'next/image'

import { ContentFrame } from '#/app/_components/ContentFrame'
import { PageHeader } from '#/app/_components/PageHeader'
import { SiteChrome } from '#/app/_components/SiteChrome'
import { Link } from '#/components/Link'
import { name, siteUrl } from '#/site.config'

const pageTitle = 'Projects'
const pageDescription = 'Selected tools, experiments, and web apps.'
const pageMetadataTitle = `${pageTitle} | ${name}`
const projectsPageUrl = `${siteUrl}/projects`

const projectLinks = [
  {
    title: 'NYU Unoccupied Space Finder',
    description: "Find a place to chill-out when you're on campus.",
    href: '/projects/nyu-space',
    cover: '/images/space-finder.avif',
  },
  {
    title: 'NYU Academic Calendar Subscriber',
    description: "Subscribe to NYU's Academic Calendar via Google Calendar or iCal.",
    href: '/projects/nyu-academic-calendar',
    cover: '/images/nyu.avif',
  },
  {
    title: 'Metasearch',
    description: 'A customizable search engine aggregator.',
    href: 'https://search.jerrykjia.com',
    cover: '/images/metasearch.avif',
  },
] satisfies ReadonlyArray<{
  title: string
  description: string
  href: string
  cover: string
}>

export const revalidate = 3600

export const metadata: Metadata = {
  title: pageTitle,
  description: pageDescription,
  alternates: {
    canonical: '/projects',
  },
  openGraph: {
    title: pageMetadataTitle,
    description: pageDescription,
    url: projectsPageUrl,
  },
  twitter: {
    card: 'summary_large_image',
    title: pageMetadataTitle,
    description: pageDescription,
  },
}

export default function ProjectsPage() {
  return (
    <SiteChrome header={<PageHeader coverImage="/images/tools.avif" title={pageTitle} />}>
      <ContentFrame>
        <section className="mx-auto w-full max-w-[992px]">
          <ul className="grid gap-5 sm:grid-cols-2">
            {projectLinks.map(({ title, description, href, cover }) => (
              <li key={title} className="list-none">
                <Link
                  href={href}
                  external={href.startsWith('https://')}
                  className="group block h-full overflow-hidden rounded-xl bg-white shadow-md transition-shadow hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600 dark:bg-gray-800"
                >
                  <div className="relative aspect-[1.875] w-full overflow-hidden">
                    <Image
                      src={cover}
                      alt=""
                      fill
                      quality={75}
                      sizes="(min-width: 1024px) 486px, (min-width: 640px) 50vw, calc(100vw - 2rem)"
                      className="object-cover"
                    />
                  </div>
                  <div className="p-6">
                    <h2 className="text-2xl leading-tight font-semibold text-gray-900 dark:text-gray-50">
                      {title}
                    </h2>
                    <p className="mt-3 leading-6 text-gray-500 dark:text-gray-300">{description}</p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </ContentFrame>
    </SiteChrome>
  )
}
