import { cn } from '#/lib/utils'

const contentFrameClassName =
  'relative container -mt-5 flex w-full flex-1 justify-center rounded-shell bg-white p-4 shadow-md lg:m-4 lg:gap-4 lg:rounded-none lg:bg-transparent lg:shadow-none dark:bg-gray-900 lg:dark:bg-transparent'

export function ContentFrame({
  as = 'main',
  children,
  className,
  id = 'main-container',
  ...properties
}: ContentFrame.Props) {
  const frameProps = { ...properties, className: cn(contentFrameClassName, className), id }

  return as === 'div' ? (
    <div {...frameProps}>{children}</div>
  ) : (
    <main {...frameProps}>{children}</main>
  )
}

export namespace ContentFrame {
  export interface Props extends Omit<React.ComponentProps<'main'>, 'ref'> {
    /** Chooses the semantic wrapper while preserving the frame layout. */
    as?: 'main' | 'div'
  }
}
