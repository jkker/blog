import NextLink from 'next/link'

type LinkProps = React.ComponentProps<typeof NextLink> & {
  external?: boolean
}

export function Link({
  external = false,
  prefetch = false,
  rel,
  target,
  ...properties
}: LinkProps) {
  const resolvedTarget = external ? (target ?? '_blank') : target
  let resolvedRel = rel

  if (external) {
    const relTokens = rel?.split(/\s+/).filter(Boolean) ?? []
    relTokens.push('noopener', 'noreferrer')
    resolvedRel = [...new Set(relTokens)].join(' ')
  }

  return <NextLink {...properties} prefetch={prefetch} target={resolvedTarget} rel={resolvedRel} />
}
