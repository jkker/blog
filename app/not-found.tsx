import Image from 'next/image'

import { RouteStatusPage } from '#/app/_components/RouteStatusPage'

const notFoundImageSrc = '/404.avif'

export default function NotFound() {
  return (
    <RouteStatusPage
      coverImage={notFoundImageSrc}
      headerTitle="Not found"
      title="Notion Page Not Found"
      align="center"
      media={
        <Image
          src={notFoundImageSrc}
          alt="404 Not Found"
          className="mx-auto mt-6"
          width={480}
          height={320}
        />
      }
    >
      <p>Not found</p>
    </RouteStatusPage>
  )
}
