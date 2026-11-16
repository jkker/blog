import { mkdir, readdir, rm } from 'node:fs/promises'
import { join } from 'node:path'

await mkdir('.next/cache', { recursive: true })
for (const entry of await readdir('.next'))
  if (entry !== 'cache' && entry !== 'dev')
    await rm(join('.next', entry), { recursive: true, force: true })

for (const entry of await readdir('.next/cache'))
  if (entry !== 'fetch-cache' && entry !== 'images')
    await rm(join('.next/cache', entry), { recursive: true, force: true })

console.log('Prepared a clean build; retained HTTP, image, and development caches.')
