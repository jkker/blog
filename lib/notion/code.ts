import { type } from 'arktype'

export const SHIKI_CODE_FORMAT_KEY = 'shikiCode'

export const codeFormat = type({
  'shikiCode?': {
    html: 'string',
    language: 'string',
    displayLanguage: 'string',
    plainText: 'string',
  },
})

export type ShikiCodeMetadata = NonNullable<typeof codeFormat.infer.shikiCode>
