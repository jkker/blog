import 'server-only'
import { NotionAPI } from 'notion-client'

export const notion = new NotionAPI({
  ofetchOptions: {
    next: { revalidate: 3600, tags: ['notion-content'] },
  },
})
