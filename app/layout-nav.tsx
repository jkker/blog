'use client'

import { Code, Home, Menu, type LucideIcon, User, Workflow, X } from 'lucide-react'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'

import { ThemeToggleButton } from '#/app/_components/ThemeToggleButton'
import { Link } from '#/components/Link'
import type { NavigationLink } from '#/lib/types'
import { cn } from '#/lib/utils'

import { navButtonClassName } from './_components/nav-styles'

const navigationItemIcons: Record<string, LucideIcon> = {
  projects: Workflow,
  code: Code,
  user: User,
  home: Home,
}

const navIconButtonClassName = cn(
  'group relative flex items-center justify-center gap-2 rounded-control p-2.5 text-base transition-[background-color] duration-200 ease-in-out',
  'outline-transparent focus-visible:outline-1 focus-visible:outline-black focus-visible:dark:outline-white',
  'text-current hover:bg-gray-500/10 active:bg-gray-500/20',
)

const navButtonIconClassName = cn(
  'pointer-events-none inline-flex h-[1.125rem] w-[1.125rem] items-center justify-center',
  'fill-current text-current',
)

export function NavBar({ breadcrumbs, className, navigationLinks, ...properties }: NavBar.Props) {
  const pathname = usePathname()
  const [menu, setMenu] = useState({ pathname, open: false })
  const [scroll, setScroll] = useState({ visible: true, atTop: true })

  const menuOpen = menu.pathname === pathname && menu.open
  const menuLabel = menuOpen ? 'Close menu' : 'Open menu'

  useEffect(() => {
    const mainContainer = document.getElementById('main-container')
    if (!mainContainer) return undefined

    let previousScrollY = window.scrollY
    let frame = 0

    const updateNav = () => {
      frame = 0
      const currentScrollY = window.scrollY
      const mainTop = mainContainer.getBoundingClientRect().top + currentScrollY
      const visible = currentScrollY <= previousScrollY || currentScrollY < mainTop
      const atTop = currentScrollY < mainTop / 2

      setScroll((previous) =>
        previous.visible === visible && previous.atTop === atTop ? previous : { visible, atTop },
      )
      setMenu((previous) =>
        previous.pathname !== pathname || (!visible && previous.open)
          ? { pathname, open: false }
          : previous,
      )
      previousScrollY = currentScrollY
    }

    function scheduleUpdate() {
      if (!frame) frame = window.requestAnimationFrame(updateNav)
    }

    scheduleUpdate()
    window.addEventListener('scroll', scheduleUpdate, { passive: true })
    window.addEventListener('resize', scheduleUpdate)
    return () => {
      window.cancelAnimationFrame(frame)
      window.removeEventListener('scroll', scheduleUpdate)
      window.removeEventListener('resize', scheduleUpdate)
    }
  }, [pathname])

  return (
    <>
      <button
        type="button"
        id="site-nav-overlay"
        aria-label="Close menu"
        className="fixed inset-0 z-40 cursor-default bg-transparent sm:hidden"
        hidden={!menuOpen}
        onClick={() => setMenu({ pathname, open: false })}
      />
      <nav
        {...properties}
        id="site-nav"
        aria-label="Primary"
        data-menu-open={menuOpen}
        data-transparent={!menuOpen && scroll.atTop}
        data-visible={scroll.visible}
        className={cn(
          'fixed top-0 left-0 z-50 w-full transform overflow-hidden bg-transparent text-white shadow-none',
          'transition-[background-color,color,box-shadow,border-radius,top,backdrop-filter] duration-200',
          'data-[menu-open=true]:rounded-b-panel data-[menu-open=true]:shadow-xl',
          'data-[transparent=false]:bg-white/60 data-[transparent=false]:text-black data-[transparent=false]:shadow-md',
          'data-[transparent=false]:[backdrop-filter:blur(20px)_saturate(180%)] data-[transparent=false]:[-webkit-backdrop-filter:blur(20px)_saturate(180%)]',
          'dark:data-[transparent=false]:bg-gray-800/70 dark:data-[transparent=false]:text-gray-50',
          'data-[visible=false]:-top-20',
          className,
        )}
      >
        <div className="flex items-center justify-between px-2 py-1 xl:px-8">
          <ul className="relative hidden shrink scrollbar-none list-none items-center overflow-auto sm:flex [&::-webkit-scrollbar]:hidden [&>*:not(:last-child)::after]:-mx-0.5 [&>*:not(:last-child)::after]:block [&>*:not(:last-child)::after]:text-sm [&>*:not(:last-child)::after]:text-gray-400 [&>*:not(:last-child)::after]:content-['/'] dark:[&>*:not(:last-child)::after]:text-gray-500">
            <li className="flex shrink-0 items-center">
              <AvatarLink />
            </li>
            {breadcrumbs}
          </ul>
          <AvatarLink className="flex sm:hidden" />
          <div className="flex shrink-0 items-center justify-end gap-1">
            <NavigationLinksList navigationLinks={navigationLinks} className="hidden sm:flex" />
            <ThemeToggleButton className={navIconButtonClassName} />
            <button
              type="button"
              id="site-menu-toggle"
              className={cn(navIconButtonClassName, 'sm:hidden')}
              aria-label={menuLabel}
              aria-expanded={menuOpen}
              aria-controls="site-mobile-menu"
              title={menuLabel}
              onClick={() => setMenu({ pathname, open: !menuOpen })}
            >
              <span aria-hidden className={navButtonIconClassName}>
                <span data-menu-icon="open" hidden={menuOpen}>
                  <Menu size={18} />
                </span>
                <span data-menu-icon="close" hidden={!menuOpen}>
                  <X size={18} />
                </span>
              </span>
            </button>
          </div>
        </div>
        <div
          id="site-mobile-menu"
          className="w-full self-start px-2 pb-2 sm:hidden"
          hidden={!menuOpen}
          onClick={() => setMenu({ pathname, open: false })}
        >
          <NavigationLinksList navigationLinks={navigationLinks} mobile />
        </div>
      </nav>
    </>
  )
}

export namespace NavBar {
  export interface Props extends Omit<React.ComponentProps<'nav'>, 'children' | 'id'> {
    breadcrumbs?: React.ReactNode
    navigationLinks: readonly NavigationLink[]
  }
}

function AvatarLink({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      className={cn(navButtonClassName, 'gap-2 whitespace-nowrap', className)}
      title="About Me"
    >
      <span
        aria-hidden
        className="block h-6 w-6 rounded-full bg-cover bg-center"
        style={{ backgroundImage: "url('/avatar.avif')" }}
      />
      <span>Jerry K Jia</span>
    </Link>
  )
}

function NavigationLinksList({
  navigationLinks,
  mobile = false,
  className,
}: {
  navigationLinks: readonly NavigationLink[]
  mobile?: boolean
  className?: string
}) {
  const mobileMenuLink = mobile || undefined

  return (
    <div className={cn('items-center gap-1', className)}>
      {navigationLinks.map((link) => {
        const { title, url, icon, external } = link
        const Icon = navigationItemIcons[icon ?? ''] ?? Home

        return (
          <Link
            key={title}
            href={url}
            className={cn(navButtonClassName, 'w-full justify-start gap-4')}
            data-menu-link
            data-mobile-menu-link={mobileMenuLink}
            title={title}
            external={external}
          >
            <Icon size={16} />
            {title}
          </Link>
        )
      })}
    </div>
  )
}
