'use client'

import { ClipboardCheck, Copy } from 'lucide-react'
import type { CodeBlock } from 'notion-types'
import { getTextContent } from 'notion-utils'
import { useEffect, useRef, useState } from 'react'
import { Text } from 'react-notion-x'

import { IconButton } from '#/components/IconButton'
import type { codeFormat } from '#/lib/notion/code'
import { cn, escapeHtml } from '#/lib/utils'

type ShikiCodeProps = {
  block: Omit<CodeBlock, 'format'> & { format?: typeof codeFormat.infer }

  /**
   * Preserves compatibility with the Notion renderer when a block omits an explicit language annotation.
   */
  defaultLanguage?: string

  className?: string
}

export function ShikiCode({ block, defaultLanguage: _defaultLanguage, className }: ShikiCodeProps) {
  const metadata = block.format?.shikiCode
  const plainText = metadata?.plainText ?? getTextContent(block.properties.title)
  const highlightedCodeMatch = metadata?.html.match(/<code\b([^>]*)>([\s\S]*?)<\/code>/i)
  const highlightedCodeAttributes = highlightedCodeMatch?.[1]
  const highlightedCodeMarkup = highlightedCodeMatch?.[2]
  const isHighlighted = !!metadata
  const languageClassName = `language-${metadata?.language ?? 'text'}`
  const blockClassName = cn('notion-code', languageClassName, className)
  let codeClassName: string | undefined
  let html: string | undefined

  if (metadata) {
    codeClassName = highlightedCodeAttributes?.match(/class="([^"]+)"/i)?.[1] ?? languageClassName
    html = highlightedCodeMarkup
      ? highlightedCodeMarkup.replaceAll(
          /(^|[;"'])color:\s*(#[0-9A-Fa-f]{6})/g,
          (match: string, prefix: string, color: string) => {
            const replacement = shikiLightColorReplacements[color.toUpperCase()]

            if (!replacement) return match
            return `${prefix}color:${replacement}`
          },
        )
      : escapeHtml(plainText)
  }
  const caption = block.properties.caption
  const codeMarkupProps = html ? { dangerouslySetInnerHTML: { __html: html } } : undefined

  const [isCopied, setIsCopied] = useState(false)
  const copyTimeout = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(
    () => () => {
      if (copyTimeout.current) clearTimeout(copyTimeout.current)
    },
    [],
  )

  const onCopy = async () => {
    if (!navigator.clipboard) return

    try {
      await navigator.clipboard.writeText(plainText)
    } catch {
      return
    }

    setIsCopied(true)
    if (copyTimeout.current) clearTimeout(copyTimeout.current)
    copyTimeout.current = setTimeout(() => setIsCopied(false), 1_200)
  }

  return (
    <>
      <pre
        data-shiki-highlighted={isHighlighted || undefined}
        className={blockClassName}
        tabIndex={0}
      >
        <div className="notion-code-copy">
          <IconButton
            label="Copy code"
            icon={isCopied ? <ClipboardCheck size={16} /> : <Copy size={16} />}
            className="bg-gray-100 text-gray-700 shadow-sm hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-100 dark:hover:bg-gray-600"
            onClick={onCopy}
          />
          {isCopied && (
            <div className="notion-code-copy-tooltip">
              <div>Copied</div>
            </div>
          )}
        </div>
        <code className={codeClassName} {...codeMarkupProps}>
          {html ? undefined : plainText}
        </code>
      </pre>
      {caption ? (
        <figcaption className="notion-asset-caption">
          <Text value={caption} block={block} />
        </figcaption>
      ) : null}
    </>
  )
}

const shikiLightColorReplacements: Record<string, string> = {
  '#D73A49': '#B31D28',
  '#E36209': '#9A3412',
  '#22863A': '#116329',
  '#6A737D': '#57606A',
}
