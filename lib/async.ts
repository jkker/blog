import { Semaphore } from 'es-toolkit'

export async function mapWithConcurrency<T, R>(
  values: readonly T[],
  concurrency: number,
  mapper: (value: T, index: number) => Promise<R>,
) {
  const semaphore = new Semaphore(concurrency)

  return Promise.all(
    values.map(async (value, index) => {
      await semaphore.acquire()
      try {
        return await mapper(value, index)
      } finally {
        semaphore.release()
      }
    }),
  )
}
