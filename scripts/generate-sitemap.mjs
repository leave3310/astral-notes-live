import { readFile, readdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

const origin = 'https://zodi.page'
const dist = 'dist'
const urls = new Set()

async function collect(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name)
    if (entry.isDirectory()) {
      await collect(path)
    } else if (entry.name === 'index.html') {
      const html = await readFile(path, 'utf8')
      const links = html.match(/<link\b[^>]*>/gi) || []
      const canonical = links.find(link => /\brel=["']canonical["']/i.test(link))
      const href = canonical?.match(/\bhref=["']([^"']+)["']/i)?.[1]
      if (!href) throw new Error('Missing canonical URL: ' + path)
      const url = new URL(href)
      if (url.origin !== origin || url.search || url.hash) {
        throw new Error('Invalid canonical URL: ' + href)
      }
      urls.add(url.href)
    }
  }
}

await collect(dist)
if (!urls.has(origin + '/')) throw new Error('Missing homepage in sitemap')
const escapeXml = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&apos;')
const entries = [...urls].sort().map(url => '  <url><loc>' + escapeXml(url) + '</loc></url>').join('\n')
await writeFile(join(dist, 'sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + entries + '\n</urlset>\n')
await writeFile(join(dist, 'robots.txt'), 'User-agent: *\nAllow: /\nSitemap: ' + origin + '/sitemap.xml\n')
console.log('Sitemap generated: ' + urls.size + ' canonical URLs')
