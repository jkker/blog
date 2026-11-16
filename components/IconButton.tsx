import { Link } from '#/components/Link'
import { cn } from '#/lib/utils'

import { Rotate, type IconRotation } from './Rotate'

const iconButtonClassName = cn(
  'group relative inline-flex h-9 w-9 items-center justify-center rounded-control text-current',
  'transition-[background-color,border-color,box-shadow,color,transform] duration-200 ease-out',
  'outline-transparent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500',
  'active:scale-95 disabled:pointer-events-none disabled:opacity-50',
)

const iconButtonIconClassName = cn(
  'pointer-events-none inline-flex h-[1.125rem] w-[1.125rem] items-center justify-center',
  'fill-current text-current',
)

const iconButtonGroupClassName = 'inline-flex text-inherit'

const iconButtonGroupOrientationClassNames = {
  horizontal: cn(
    'flex-row',
    '*:rounded-none [&>*:first-child]:rounded-l-control [&>*:last-child]:rounded-r-control',
  ),
  vertical: cn(
    'flex-col',
    '*:rounded-none [&>*:first-child]:rounded-t-control [&>*:last-child]:rounded-b-control',
  ),
} satisfies Record<'horizontal' | 'vertical', string>

export function IconButton({
  label,
  icon,
  iconClassName,
  className,
  title,
  ...properties
}: IconButton.Props) {
  return (
    <button
      {...properties}
      type="button"
      className={cn(iconButtonClassName, className)}
      title={title ?? label}
      aria-label={label}
    >
      {renderIconButtonIcon(icon, iconClassName)}
    </button>
  )
}

export namespace IconButton {
  export interface Props extends Omit<
    React.ComponentProps<'button'>,
    'aria-label' | 'children' | 'type'
  > {
    label: string
    icon: React.ReactNode
    iconClassName?: string
  }
}

export function IconButtonToggle({
  pressed,
  activeIcon,
  inactiveIcon,
  activeLabel,
  inactiveLabel,
  activeIconClassName,
  inactiveIconClassName,
  activeRotation,
  inactiveRotation,
  animated,
  toggle = true,
  iconClassName,
  ...properties
}: IconButtonToggle.Props) {
  return (
    <IconButton
      {...properties}
      aria-pressed={toggle ? pressed : undefined}
      label={pressed ? activeLabel : inactiveLabel}
      iconClassName={iconClassName}
      icon={
        <Rotate
          active={pressed}
          activeIcon={activeIcon}
          inactiveIcon={inactiveIcon}
          activeClassName={activeIconClassName}
          inactiveClassName={inactiveIconClassName}
          activeRotation={activeRotation}
          inactiveRotation={inactiveRotation}
          animated={animated}
        />
      }
    />
  )
}

export namespace IconButtonToggle {
  export interface Props extends Omit<IconButton.Props, 'aria-pressed' | 'icon' | 'label'> {
    pressed: boolean
    activeIcon: React.ReactNode
    inactiveIcon: React.ReactNode
    activeLabel: string
    inactiveLabel: string
    activeIconClassName?: string
    inactiveIconClassName?: string
    activeRotation?: IconRotation
    inactiveRotation?: IconRotation
    animated?: boolean

    /**
     * Disables toggle semantics when the control reflects a transient status instead of a persistent pressed state.
     */
    toggle?: boolean
  }
}

export function IconLinkButton({
  label,
  icon,
  iconClassName,
  className,
  title,
  ...properties
}: IconLinkButton.Props) {
  return (
    <Link
      {...properties}
      className={cn(iconButtonClassName, className)}
      title={title ?? label}
      aria-label={label}
    >
      {renderIconButtonIcon(icon, iconClassName)}
    </Link>
  )
}

export namespace IconLinkButton {
  export interface Props extends Omit<
    React.ComponentProps<typeof Link>,
    'aria-label' | 'children'
  > {
    label: string
    icon: React.ReactNode
    iconClassName?: string
  }
}

export function IconButtonGroup({
  orientation = 'horizontal',
  className,
  ...properties
}: IconButtonGroup.Props) {
  return (
    <div
      {...properties}
      data-orientation={orientation}
      className={cn(
        iconButtonGroupClassName,
        iconButtonGroupOrientationClassNames[orientation],
        className,
      )}
    />
  )
}

export namespace IconButtonGroup {
  export interface Props extends React.ComponentProps<'div'> {
    orientation?: 'horizontal' | 'vertical'
  }
}

function renderIconButtonIcon(icon: React.ReactNode, iconClassName?: string) {
  return (
    <span aria-hidden className={cn(iconButtonIconClassName, iconClassName)}>
      {icon}
    </span>
  )
}
