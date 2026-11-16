import * as React from 'react'
import type { Simplify } from 'type-fest'
export type Optional<T, U extends PropertyKey> = Simplify<
  Omit<T, Extract<keyof T, U>> & Partial<Pick<T, Extract<keyof T, U>>>
>

export function prefill<TProps = {}, TDefaults extends Partial<TProps> = {}>(
  Component: React.ComponentType<TProps>,
  defaultProps: TDefaults,
) {
  return (props: Optional<TProps, keyof TDefaults>) => (
    // oxlint-disable-next-line typescript/no-unsafe-type-assertion
    <Component {...defaultProps} {...(props as TProps)} />
  )
}
