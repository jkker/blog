import { access, readdir, readFile } from 'node:fs/promises'
import { join } from 'node:path'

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
      if (/(?:src|srcset)="\/_next\/image\?/.test(html))
        failures.push(`${path}: image references the Next.js runtime optimizer`)
      const assets = new Set(
        Array.from(
          html.matchAll(/(?:href|src)="(\/_next\/static\/[^"?]+)/g),
          ([, asset]) => asset!,
        ),
      )
      for (const asset of assets)
        try {
          await access(join('out', asset))
        } catch {
          failures.push(`${path}: ${asset}`)
        }
    }
  }
}
await inspect('out')
for (const file of [
  'index.html',
  '404.html',
  'about.html',
  'robots.txt',
  'sitemap.xml',
  'feed',
  'feed.xml',
])
  await access(join('out', file))
if (failures.length) throw new Error(`Static export validation failed:\n${failures.join('\n')}`)
console.log(`Validated ${pages.length} exported HTML files and required static routes.`)
