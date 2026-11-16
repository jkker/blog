import { access, readdir, readFile, rm } from 'node:fs/promises'
import { join } from 'node:path'

// Next 16.4 can retain seed responses with obsolete chunk URLs after prerendering.
// Runtime will seed its route cache from the finalized app HTML instead.
await rm('.next/server/route-cache', { recursive: true, force: true })

const pages: string[] = []
const failures: string[] = []
async function inspect(directory: string) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name)
    if (entry.isDirectory()) await inspect(path)
    else if (entry.name.endsWith('.html')) {
      pages.push(path)
      const html = await readFile(path, 'utf8')
      if (entry.name !== '_global-error.html' && html.includes('id="__next_error__"'))
        failures.push(`${path}: unexpected error document in a prerendered route`)
      const assets = new Set(
        Array.from(
          html.matchAll(/(?:href|src)="(\/_next\/static\/[^"?]+)/g),
          ([, asset]) => asset!,
        ),
      )
      for (const asset of assets)
        try {
          await access(join('.next', asset.slice('/_next/'.length)))
        } catch {
          failures.push(`${path}: ${asset}`)
        }
    }
  }
}
await inspect('.next/server/app')
if (failures.length)
  throw new Error(`Prerendered pages reference missing assets:\n${failures.join('\n')}`)
console.log(
  `Validated required assets in ${pages.length} prerendered pages; cleared generated route seed cache.`,
)
