import type { PageMap } from 'notion-types'

export type { Block, ExtendedRecordMap, PageBlock, PageMap } from 'notion-types'

export interface Site {
  name: string
  domain: string

  rootNotionPageId: string
  rootNotionSpaceId: string | null

  description?: string
}

export interface NavigationLink {
  title: string
  icon: string
  pageId?: string
  url: string
  external?: boolean
}

export interface SiteMap {
  site: Site
  pageMap: PageMap
  canonicalPageMap: CanonicalPageMap
}

export interface CanonicalPageMap {
  [canonicalPageId: string]: string
}

export interface PageUrlOverridesMap {
  // maps from a URL path to the notion page id the page should be resolved to
  // (this overrides the built-in URL path generation for these pages)
  [pagePath: string]: string
}
