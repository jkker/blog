'use client'

import dynamic from 'next/dynamic'

const RouteStatusPage = dynamic(() =>
  import('#/app/_components/RouteStatusPage').then((module) => module.RouteStatusPage),
)

const errorImageSrc = '/error.avif'

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <RouteStatusPage coverImage={errorImageSrc} headerTitle="Error" title="Something went wrong">
      <p>{error.message}</p>
      <button
        type="button"
        onClick={reset}
        className="mt-4 rounded-control bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500"
      >
        Try again
      </button>
    </RouteStatusPage>
  )
}
