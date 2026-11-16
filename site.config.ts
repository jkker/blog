import legacyPages from '#/lib/notion/legacy-pages.json' with { type: 'json' }
import type { NavigationLink, PageUrlOverridesMap } from '#/lib/types'

import { DEV } from './lib/env'

export const rootNotionPageId = 'eae99f65470b415b913f482060e43381'
export const postsCollectionId = '046e539cfcd04dad8704d00994d66bed'
export const name = 'Anti-Involutionist'
export const domain = 'erry.dev'
export const siteUrl = `https://${domain}`
export const author = 'Jerry K Jia'
export const yearStarted = 2022
export const description = 'Striving to escape the vortex of involution'

export const defaultPageCover = `${siteUrl}/images/city.avif`
export const isPreviewImageSupportEnabled = true

export const pageUrlOverrides: PageUrlOverridesMap = {
  ...legacyPages,
  '/acknowledgement-legal-information': 'ec61b821a2e74cb893df121f16cf8268',
  '/about': '6ce65fc4d4be42e8b613cb8e6558c4cf',
  '/snippets': '026ab99d63fd44e2bdfc1e1f0fccae62',
  '/workshop-nodejs-debugging-in-vs-code': '0a1411899d4f46e483b421f074acda42',
}

export const navigationLinks: readonly NavigationLink[] = [
  {
    title: 'Home',
    url: '/',
    icon: 'home',
  },
  {
    title: 'Projects',
    url: '/projects',
    icon: 'projects',
  },
  {
    title: 'Snippets',
    url: '/snippets',
    icon: 'code',
    pageId: '026ab99d63fd44e2bdfc1e1f0fccae62',
  },
  {
    title: 'About',
    url: '/about',
    icon: 'user',
    pageId: '6ce65fc4d4be42e8b613cb8e6558c4cf',
  },
]

export const includeNotionIdInUrls = DEV

export const rootNotionSpaceId = undefined
