import 'server-only'
import type { CodeBlock, ExtendedRecordMap } from 'notion-types'
import { getBlockTitle, getBlockValue } from 'notion-utils'
import { bundledLanguages, codeToHtml } from 'shiki'

import { codeFormat, SHIKI_CODE_FORMAT_KEY, type ShikiCodeMetadata } from './code'

const languageAliases: Record<string, string> = {
  'c#': 'csharp',
  'c++': 'cpp',
  'f#': 'fsharp',
  'objective c': 'objective-c',
  'objective-c': 'objective-c',
  bash: 'bash',
  dockerfile: 'docker',
  html: 'html',
  javascript: 'javascript',
  js: 'javascript',
  jsx: 'jsx',
  makefile: 'make',
  markdown: 'markdown',
  md: 'markdown',
  plain: 'text',
  'plain text': 'text',
  shell: 'shellscript',
  'shell script': 'shellscript',
  sh: 'shellscript',
  text: 'text',
  ts: 'typescript',
  tsx: 'tsx',
  typescript: 'typescript',
  xml: 'xml',
  yaml: 'yaml',
  yml: 'yaml',
  zsh: 'shellscript',
}

export async function highlightNotionCodeBlocks(recordMap: ExtendedRecordMap) {
  await Promise.all(
    Object.values(recordMap.block ?? {}).map(async (blockBox) => {
      const block = getBlockValue(blockBox)
      if (!block || block.type !== 'code') return

      block.format = {
        ...codeFormat.assert(block.format ?? {}),
        [SHIKI_CODE_FORMAT_KEY]: await highlightCodeBlock(block, recordMap),
      }
    }),
  )
}

async function highlightCodeBlock(
  block: CodeBlock,
  recordMap: ExtendedRecordMap,
): Promise<ShikiCodeMetadata> {
  const plainText = getBlockTitle(block, recordMap)
  const displayLanguage = block.properties.language?.[0]?.[0] || 'text'
  const language = getShikiLanguage(displayLanguage)
  const html = addNotionCodeAttributes(
    await codeToHtml(plainText, {
      lang: language,
      themes: {
        light: 'github-light',
        dark: 'monokai',
      },
      defaultColor: 'light',
    }),
    language,
  )

  return {
    html,
    language,
    displayLanguage,
    plainText,
  }
}

function getShikiLanguage(language: string) {
  const normalized = language.trim().toLowerCase()
  const alias = languageAliases[normalized] ?? normalized.replaceAll(' ', '-')

  if (alias === 'text' || alias in bundledLanguages) return alias
  return 'text'
}

function addNotionCodeAttributes(html: string, language: string) {
  const languageClass = `language-${language}`
  return html.replace(
    '<pre class="shiki',
    `<pre data-shiki-code class="notion-code ${languageClass} shiki`,
  )
}
