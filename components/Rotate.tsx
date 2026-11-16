import { cn } from '#/lib/utils'

export type IconRotation = 'clockwise' | 'counterClockwise' | 'flip'

const rotateSlotClassName = cn(
  'absolute inset-0 flex items-center justify-center will-change-transform',
  'motion-reduce:transform-none motion-reduce:transition-none',
)

const rotateSlotAnimatedClassName = cn(
  '[transition-property:opacity,transform] [transition-delay:150ms,0ms] [transition-duration:0s,300ms]',
  'ease-in-out',
)

const hiddenRotationClassNames = {
  clockwise: '[transform:rotate(90deg)_scale(0.6)]',
  counterClockwise: '[transform:rotate(-90deg)_scale(0.6)]',
  flip: '[transform:rotate(180deg)_scale(0.6)]',
} satisfies Record<IconRotation, string>

type RotateProps = Omit<React.ComponentProps<'span'>, 'aria-hidden' | 'children'> & {
  active: boolean
  activeIcon: React.ReactNode
  inactiveIcon: React.ReactNode
  activeClassName?: string
  inactiveClassName?: string
  activeRotation?: IconRotation
  inactiveRotation?: IconRotation
  animated?: boolean
}

export function Rotate({
  active,
  activeIcon,
  inactiveIcon,
  className,
  activeClassName,
  inactiveClassName,
  activeRotation = 'counterClockwise',
  inactiveRotation = 'clockwise',
  animated = true,
  ...properties
}: RotateProps) {
  const inactiveStateClassName = active
    ? cn('opacity-0', hiddenRotationClassNames[inactiveRotation])
    : 'opacity-100'
  const activeStateClassName = active
    ? 'opacity-100'
    : cn('opacity-0', hiddenRotationClassNames[activeRotation])
  const layers = [
    {
      key: 'inactive',
      icon: inactiveIcon,
      className: cn(inactiveStateClassName, inactiveClassName),
    },
    {
      key: 'active',
      icon: activeIcon,
      className: cn(activeStateClassName, activeClassName),
    },
  ]

  return (
    <span
      {...properties}
      aria-hidden
      className={cn('relative inline-flex size-full items-center justify-center', className)}
    >
      {layers.map((layer) => (
        <span
          key={layer.key}
          className={cn(
            rotateSlotClassName,
            animated && rotateSlotAnimatedClassName,
            layer.className,
          )}
        >
          {layer.icon}
        </span>
      ))}
    </span>
  )
}
