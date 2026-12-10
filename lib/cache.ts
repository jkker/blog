import { createHash } from 'node:crypto'

import { TraversalError, type } from 'arktype'
import { createStorage, prefixStorage, type Storage, type StorageValue } from 'unstorage'
import fsLite from 'unstorage/drivers/fs-lite'
import memory from 'unstorage/drivers/memory'

import { DEV } from '#/lib/env'

type CacheOptions<TArgs extends unknown[]> = {
  base?: string
  ttl?: number
  getKey?: (...args: TArgs) => string
}

const cacheEntry = type({ value: 'unknown', expiresAt: 'number | null' })
type CacheEntry<TValue extends StorageValue> = Omit<typeof cacheEntry.infer, 'value'> & {
  value: TValue
}

const storage = prefixStorage<StorageValue>(
  createStorage({
    driver:
      process.env.NODE_ENV === 'test' && !DEV
        ? memory()
        : fsLite({ base: DEV ? './cache' : '.next/cache/notion' }),
  }),
  'v2',
)

export function getCacheStorage(base = ''): Storage {
  return base ? prefixStorage(storage, base) : storage
}

export function cache<TArgs extends unknown[], TValue extends StorageValue>(
  fn: (...args: TArgs) => Promise<TValue> | TValue,
  {
    base = '',
    ttl = 0,
    getKey = (...args: TArgs) => JSON.stringify(args),
  }: CacheOptions<TArgs> = {},
) {
  const cacheStorage = getCacheStorage(base)
  const inflight = new Map<string, Promise<TValue>>()

  return async (...args: TArgs): Promise<TValue> => {
    const key = createHash('sha256')
      .update(getKey(...args))
      .digest('hex')
    const entry = await cacheStorage.getItem<CacheEntry<TValue>>(key)
    if (entry) cacheEntry.assert(entry)
    if (entry && (entry.expiresAt === null || entry.expiresAt > Date.now())) return entry.value
    const staleValue = entry?.value

    const inflightKey = base ? `${base}:${key}` : key
    const existing = inflight.get(inflightKey)
    if (existing) return existing

    // Register the load before invoking it, including synchronous loaders.
    const pending = Promise.resolve()
      .then(async () => {
        const result = await fn(...args)
        if (result !== undefined)
          await cacheStorage.setItem(key, {
            value: result,
            expiresAt: ttl > 0 ? Date.now() + ttl : null,
          } satisfies CacheEntry<TValue>)
        return result
      })
      .catch((error: unknown) => {
        if (error instanceof TraversalError) throw error
        if (staleValue !== null && staleValue !== undefined) return staleValue
        throw error
      })
      .finally(() => {
        inflight.delete(inflightKey)
      })

    inflight.set(inflightKey, pending)
    return pending
  }
}
