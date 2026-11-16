'use client'

import { CodeXml, Link2, Mail, Rss } from 'lucide-react'
import Image from 'next/image'
import { useRef, useState } from 'react'

import { IconLinkButton } from '#/components/IconButton'
import { useWindowRafUpdate } from '#/hooks/useWindowRafUpdate'
import { cn } from '#/lib/utils'
import { author, description } from '#/site.config'

const frostedPanelClassName = cn(
  'overflow-hidden rounded-xl bg-white/70 text-gray-900 shadow-md',
  '[backdrop-filter:blur(20px)_saturate(180%)] [-webkit-backdrop-filter:blur(20px)_saturate(180%)]',
  'lg:bg-white dark:bg-gray-700/80 dark:text-gray-100 lg:dark:bg-gray-800',
)

const authorSocialLinkClassName =
  'h-8 w-8 rounded-full text-gray-500 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-300 dark:hover:bg-gray-700 dark:hover:text-white'

const tableOfContentNavClassName =
  'scrollbar-thin [scrollbar-color:#a1a1a1_#e5e5e5] overscroll-contain overflow-y-auto [&::-webkit-scrollbar]:h-2.5 [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded [&::-webkit-scrollbar-thumb]:bg-gray-300 dark:[&::-webkit-scrollbar-thumb]:bg-gray-600 [&::-webkit-scrollbar-track]:rounded dark:[&::-webkit-scrollbar-track]:bg-transparent'

type TableOfContentVariant = 'desktop' | 'mobile'
const tableOfContentViewportOffset = 96
const tableOfContentVariantConfig = {
  mobile: {
    ariaLabel: 'Mobile table of contents',
    asideClassName: 'fixed right-10 bottom-24 z-20 flex flex-col-reverse gap-4 lg:hidden',
    navAriaLabel: 'Mobile table of contents links',
    navClassName: 'max-h-100 p-4 pt-3',
    panelId: 'mobile-table-of-content',
    tocItemPrefix: 'mobile-toc',
  },
  desktop: {
    ariaLabel: 'Table of contents',
    asideClassName:
      'hidden w-67 shrink-0 flex-col gap-4 self-start lg:sticky lg:top-5 lg:right-0 lg:bottom-0 lg:flex',
    navAriaLabel: 'Table of contents links',
    navClassName: 'max-h-[45vh] p-3',
    panelId: 'tableOfContent',
    tocItemPrefix: 'toc',
  },
} satisfies Record<
  TableOfContentVariant,
  {
    ariaLabel: string
    asideClassName: string
    navAriaLabel: string
    navClassName: string
    panelId: string
    tocItemPrefix: string
  }
>

export function TableOfContent({
  tableOfContent,
  variant,
  visible = false,
  className,
  ...properties
}: TableOfContent.Props) {
  const [activeSection, setActiveSection] = useState<string | null>(tableOfContent[0]?.id ?? null)
  const tocRef = useRef<HTMLDivElement>(null)
  const variantConfig = tableOfContentVariantConfig[variant]
  const isDesktopVariant = variant === 'desktop'

  function updateFromScroll() {
    let nearestUpcoming: { id: string; distance: number } | null = null
    let latestPassed: string | null = null

    for (const { id } of tableOfContent) {
      const section = document.getElementById(id)
      if (!section) continue

      const distance = section.getBoundingClientRect().top - tableOfContentViewportOffset
      if (distance <= 0) {
        latestPassed = id
        continue
      }

      if (!nearestUpcoming || distance < nearestUpcoming.distance)
        nearestUpcoming = { id, distance }
    }

    const nextActiveSection = latestPassed ?? nearestUpcoming?.id ?? null
    if (!nextActiveSection) return

    setActiveSection((currentSection) =>
      currentSection === nextActiveSection ? currentSection : nextActiveSection,
    )

    const tocContainer = tocRef.current
    if (!tocContainer) return

    const activeElement = document.getElementById(
      `${variantConfig.tocItemPrefix}-${nextActiveSection}`,
    )
    if (!(activeElement instanceof HTMLElement)) return

    const tocRect = tocContainer.getBoundingClientRect()
    const activeRect = activeElement.getBoundingClientRect()
    if (activeRect.top >= tocRect.top && activeRect.bottom <= tocRect.bottom) return

    tocContainer.scrollTo({
      top:
        tocContainer.scrollTop +
        activeRect.top -
        tocRect.top -
        (tocRect.height - activeRect.height) / 2,
      behavior: 'instant',
    })
  }

  useWindowRafUpdate(updateFromScroll)

  return (
    <aside
      {...properties}
      aria-label={variantConfig.ariaLabel}
      className={cn(variantConfig.asideClassName, className)}
    >
      <div
        className={cn(
          'right-10 lg:block',
          frostedPanelClassName,
          variant === 'mobile' && !visible && 'hidden',
        )}
        style={{ maxWidth: 'calc(100vw - 4rem)' }}
        id={variantConfig.panelId}
      >
        {isDesktopVariant && (
          <div className="border-b border-gray-200 px-4 py-3 text-sm font-semibold tracking-wide text-gray-700 uppercase dark:border-gray-700 dark:text-gray-200">
            Table of contents
          </div>
        )}
        <nav
          aria-label={variantConfig.navAriaLabel}
          className={cn(tableOfContentNavClassName, variantConfig.navClassName)}
          ref={tocRef}
        >
          {tableOfContent.map(({ id, text, indentLevel }) => (
            <a
              key={id}
              href={`#${id}`}
              className={cn(
                'notion-table-of-contents-item',
                `notion-table-of-contents-item-indent-level-${indentLevel}`,
                activeSection === id &&
                  'text-primary-700 opacity-100 dark:text-primary-300 [&_.notion-table-of-contents-item-body]:text-primary-700 [&_.notion-table-of-contents-item-body]:opacity-100 dark:[&_.notion-table-of-contents-item-body]:text-primary-300',
              )}
              id={`${variantConfig.tocItemPrefix}-${id}`}
            >
              <span
                className="notion-table-of-contents-item-body"
                style={{ display: 'inline-block', marginLeft: indentLevel * 16 }}
              >
                {text}
              </span>
            </a>
          ))}
        </nav>
      </div>
      {isDesktopVariant && (
        <div className={cn('w-full p-4', frostedPanelClassName)}>
          <div className="flex flex-col items-center text-center">
            <Image
              src="/avatar-circle.avif"
              alt={author}
              width={72}
              height={72}
              className="h-18 w-18 rounded-full"
            />
            <div className="mt-3 text-lg font-semibold">{author}</div>
            <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">{description}</p>
          </div>
          <div className="mt-4 flex items-center justify-center gap-3">
            {authorSocialLinks.map(({ href, label, icon: Icon, external }) => (
              <IconLinkButton
                key={label}
                href={href}
                external={external}
                label={label}
                icon={<Icon size={16} />}
                className={authorSocialLinkClassName}
              />
            ))}
          </div>
        </div>
      )}
    </aside>
  )
}

export namespace TableOfContent {
  export interface Props extends Omit<React.ComponentProps<'aside'>, 'children'> {
    tableOfContent: readonly Item[]
    variant: TableOfContentVariant
    visible?: boolean
  }

  export interface Item {
    id: string
    text: string
    indentLevel: number
  }
}

const authorSocialLinks = [
  { href: 'mailto:me@jerrykjia.com', label: 'Email', icon: Mail, external: true },
  {
    href: 'https://www.linkedin.com/in/jerrykjia/',
    label: 'LinkedIn',
    icon: Link2,
    external: true,
  },
  { href: 'https://github.com/Jkker', label: 'GitHub', icon: CodeXml, external: true },
  { href: '/feed.xml', label: 'RSS', icon: Rss, external: false },
] as const
