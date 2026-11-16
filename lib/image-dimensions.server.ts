import { type } from 'arktype'

const positiveDimension = type('number > 0').atMost(Number.MAX_VALUE)
const imageDimensions = type({ width: positiveDimension, height: positiveDimension })
type ImageDimensionsSource = Partial<typeof imageDimensions.infer> & {
  originalWidth?: number | null
  originalHeight?: number | null
}

export function getImageDimensions(
  source: ImageDimensionsSource | null | undefined,
  fallback = { width: 16, height: 9 },
) {
  const width = source?.originalWidth ?? source?.width
  const height = source?.originalHeight ?? source?.height

  if (width == null || height == null) return fallback
  return imageDimensions.assert({ width, height })
}
