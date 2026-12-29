// Checks every address inside out/: pages, #anchors, files. Also: node check.mjs
import { existsSync, globSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { BASE, SITE } from './config.mjs'

export function check(out) {
  const files = globSync('**/*.html', { cwd: out })
  const html = new Map(files.map((f) => ['/' + f.replace(/(^|\/)index\.html$/, '$1'), readFileSync(`${out}/${f}`, 'utf8')]))
  const ids = new Map([...html].map(([u, t]) => [u, new Set([...t.matchAll(/ id="([^"]*)"/g)].map((m) => m[1]))]))
  const broken = []
  let count = 0
  for (const [page, text] of html) {
    if (ids.get(page).size !== [...text.matchAll(/ id="/g)].length) broken.push(`${page}: an id is used twice`)
    for (const [, raw] of text.matchAll(/ (?:href|src)="([^"]*)"/g)) {
      const link = raw.replace(/&amp;/g, '&')
      const inner = link.startsWith(SITE) ? link.slice(SITE.length - BASE.length) : link
      if (/^(https?:|mailto:|data:)/.test(inner)) continue
      count++
      const [path, hash] = inner.split('#')
      if (path && !path.startsWith(BASE + '/')) { broken.push(`${page}: ${link}`); continue }
      const target = path ? decodeURI(path.slice(BASE.length).split('?')[0]) : page
      if (html.has(target) ? hash && !ids.get(target).has(decodeURIComponent(hash)) : hash || target.endsWith('/') || !existsSync(out + target))
        broken.push(`${page}: ${link}`)
    }
  }
  console.log(`link check: ${html.size} pages, ${count} links, ${broken.length} broken`)
  return broken
}

if (import.meta.main) {
  const broken = check(fileURLToPath(new URL('out', import.meta.url)))
  if (broken.length) { console.error(broken.join('\n')); process.exit(1) }
}
