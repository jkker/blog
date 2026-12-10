import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { ContentFrame } from '#/app/_components/ContentFrame'
import { PageHeader } from '#/app/_components/PageHeader'
import { SiteChrome } from '#/app/_components/SiteChrome'

import { CalendarSubscriber, SpaceFinder } from '../tools'

export const dynamicParams = false

const projects = {
  'nyu-academic-calendar': {
    cover: '/images/nyu.avif',
    title: 'NYU Academic Calendar Subscriber',
    description: "Subscribe to NYU's Academic Calendar via Google Calendar or iCal.",
    component: CalendarSubscriber,
  },
  'nyu-space': {
    cover: '/images/space-finder.avif',
    title: 'NYU Unoccupied Space Finder',
    description: "Find a place to chill-out when you're on campus.",
    component: SpaceFinder,
  },
}

type Props = { params: Promise<{ project: string }> }

function getProject(project: string) {
  return Object.entries(projects).find(([slug]) => slug === project)?.[1]
}

export function generateStaticParams() {
  return Object.keys(projects).map((project) => ({ project }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { project } = await params
  const data = getProject(project)
  if (!data) return {}
  return {
    title: data.title,
    description: data.description,
    alternates: { canonical: `/projects/${project}` },
  }
}

export default async function ProjectPage({ params }: Props) {
  const { project } = await params
  const data = getProject(project)
  if (!data) notFound()
  const Tool = data.component
  return (
    <SiteChrome
      header={
        <PageHeader title={data.title} description={data.description} coverImage={data.cover} />
      }
    >
      <ContentFrame>
        <section className="mx-auto w-full max-w-5xl p-4">
          <Tool />
        </section>
      </ContentFrame>
    </SiteChrome>
  )
}
