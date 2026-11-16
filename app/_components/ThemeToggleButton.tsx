import { Moon, Sun } from 'lucide-react'

import { IconButton } from '#/components/IconButton'
import { cn } from '#/lib/utils'

const themeToggleIcons = [
  { Icon: Moon, className: 'dark:hidden' },
  { Icon: Sun, className: 'hidden dark:block' },
] as const

export function ThemeToggleButton({
  className,
  iconClassName,
  ...properties
}: ThemeToggleButton.Props) {
  return (
    <IconButton
      {...properties}
      data-theme-toggle
      className={className}
      label="Toggle color theme"
      iconClassName={cn('relative', iconClassName)}
      icon={
        <>
          {themeToggleIcons.map(({ Icon, className }) => (
            <span key={className} className={className}>
              <Icon size={18} />
            </span>
          ))}
        </>
      }
    />
  )
}

export namespace ThemeToggleButton {
  export type Props = Omit<IconButton.Props, 'icon' | 'label'>
}
