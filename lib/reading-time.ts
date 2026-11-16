import { getBlockTitle, getBlockValue } from 'notion-utils'

import type { Block, ExtendedRecordMap } from './types'

export type ReadingTimeInput = {
  proseText?: string | string[]
  codeBlocks?: string[]
  visualCount?: number
  locale?: string | string[]
}

export type ReadingTimeMetadata = {
  minutes: number
  rawMinutes: number
  wordCount: number
  codeLineCount: number
  visualCount: number
}

type NotionReadingTimeInput = {
  proseText: string[]
  codeBlocks: string[]
  visualCount: number
}

const proseWordsPerMinute = 225
const codeLinesPerMinute = 18
const visualSeconds = 9
const proseBlockTypes = new Set([
  'text',
  'header',
  'sub_header',
  'sub_sub_header',
  'quote',
  'callout',
  'toggle',
  'to_do',
  'bulleted_list',
  'numbered_list',
])
const visualBlockTypes = new Set(['audio', 'bookmark', 'embed', 'file', 'image', 'video'])

type SegmenterConstructor = typeof Intl.Segmenter

export function estimateReadingTime({
  proseText = '',
  codeBlocks = [],
  visualCount = 0,
  locale,
}: ReadingTimeInput): ReadingTimeMetadata {
  const prose = Array.isArray(proseText) ? proseText.join('\n') : proseText
  const wordCount = countWords(prose, locale)
  const codeLineCount = countCodeLines(codeBlocks)
  const normalizedVisualCount = Math.max(0, Math.floor(visualCount))
  const rawMinutes =
    wordCount / proseWordsPerMinute +
    codeLineCount / codeLinesPerMinute +
    (normalizedVisualCount * visualSeconds) / 60

  return {
    minutes: rawMinutes > 0 ? Math.max(1, Math.ceil(rawMinutes)) : 0,
    rawMinutes,
    wordCount,
    codeLineCount,
    visualCount: normalizedVisualCount,
  }
}

export function countWords(text: string, locale?: string | string[]) {
  const normalized = normalizeText(text)
  if (!normalized) return 0

  const Segmenter = getSegmenterConstructor()
  if (Segmenter) return countWordsWithSegmenter(Segmenter, normalized, locale)

  return countWordsWithRegex(normalized)
}

export function estimateNotionReadingTime(
  recordMap: ExtendedRecordMap,
  locale?: string | string[],
): ReadingTimeMetadata {
  const input = getNotionReadingTimeInput(recordMap)
  return estimateReadingTime({ ...input, locale })
}

function countCodeLines(codeBlocks: string[]) {
  return codeBlocks.reduce((total, block) => {
    const lines = block
      .split(/\r\n?|\n/u)
      .map((line) => line.trim())
      .filter((line) => line.length > 0)

    return total + lines.length
  }, 0)
}

function countWordsWithSegmenter(
  Segmenter: SegmenterConstructor,
  text: string,
  locale?: string | string[],
) {
  const segmenter = new Segmenter(locale, { granularity: 'word' })
  let count = 0

  for (const segment of segmenter.segment(text)) if (segment.isWordLike) count++

  return count
}

function countWordsWithRegex(text: string) {
  return Array.from(
    text.matchAll(
      /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]|[\p{L}\p{N}]+/gu,
    ),
  ).length
}

function normalizeText(text: string) {
  return text.replace(/\s+/gu, ' ').trim()
}

function getSegmenterConstructor(): SegmenterConstructor | undefined {
  return typeof Intl.Segmenter === 'function' ? Intl.Segmenter : undefined
}

function getNotionReadingTimeInput(recordMap: ExtendedRecordMap): NotionReadingTimeInput {
  const input: NotionReadingTimeInput = {
    proseText: [],
    codeBlocks: [],
    visualCount: 0,
  }

  for (const blockBox of Object.values(recordMap.block ?? {})) {
    const block = getBlockValue(blockBox)
    if (!block || shouldIgnoreBlock(block)) continue

    if (block.type === 'code') {
      const code = getMeaningfulTitle(block, recordMap)
      if (code) input.codeBlocks.push(code)
      continue
    }

    if (visualBlockTypes.has(block.type)) {
      input.visualCount++
      continue
    }

    if (!proseBlockTypes.has(block.type)) continue

    const text = getMeaningfulTitle(block, recordMap)
    if (text) input.proseText.push(text)
  }

  return input
}

function shouldIgnoreBlock(block: Block) {
  return block.type === 'divider' || block.type === 'table_of_contents' || block.type === 'page'
}

function getMeaningfulTitle(block: Block, recordMap: ExtendedRecordMap) {
  const title = getBlockTitle(block, recordMap).replace(/\s+/gu, ' ').trim()
  return title.length > 0 ? title : ''
}
