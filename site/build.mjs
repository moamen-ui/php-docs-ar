// node build.mjs [--strict]   → out/ and ../README.md (--strict: fail when a page is still in English)
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import * as pagefind from 'pagefind'
import { BASE, HOST, REPO, SITE, SOURCE_DATE, VERSION } from './config.mjs'
import { colourCss } from './code.mjs'
import { COMMIT, ORIGINAL, esc, inline, layout } from './layout.mjs'
import { parse, render } from './page.mjs'
import { check } from './check.mjs'

const at = (p) => fileURLToPath(new URL(p, import.meta.url))
const problems = []

function read(key) {
  const file = [at(`../content/${key}.md`), at(`../upstream/${key}.md`)].find(existsSync)
  if (!file) throw new Error(`${key}: no translation, and no ../upstream for the English text`)
  return { english: file.includes('/upstream/'), source: readFileSync(file, 'utf8').replaceAll('{{version}}', VERSION) }
}

// ---------- pages, in the order of the sidebar (documentation.md) ----------
const pages = new Map() // file name → page
const sections = []
const menu = read('documentation')
for (const line of menu.source.split('\n').filter((l) => l.trim())) {
  const head = /^- ## (.+)$/.exec(line)
  const link = /^(\s*)- \[(.+)\]\((.+)\)$/.exec(line)
  if (head) sections.push({ title: head[1], links: [] })
  else if (link?.[3].startsWith(`/docs/${VERSION}/`)) {
    const key = link[3].split('/').pop()
    const section = sections.at(-1)
    if (!pages.has(key)) pages.set(key, { key, section, label: link[2], url: `/docs/${key}/`, href: `${BASE}/docs/${key}/` })
    section.links.push({ text: link[2], page: pages.get(key) })
  } else if (link) sections.push({ title: link[2], href: link[3] })
  else problems.push(`documentation.md: a line I do not understand: ${line}`)
}
// The page «المصطلحات» belongs to this translation: laravel.com does not have it, so it is not in documentation.md.
{
  const page = { key: 'glossary', own: true, section: sections[0], label: 'المصطلحات', url: '/docs/glossary/', href: `${BASE}/docs/glossary/` }
  if (pages.has(page.key)) problems.push('the original has a page "glossary" now: rename ours')
  pages.set(page.key, page)
  page.section.links.push({ text: page.label, page })
}
const all = sections.flatMap((s) => (s.links ?? []).map((l) => l.page)).filter((p, i, l) => l.indexOf(p) === i)
for (const page of all) {
  const { english, source } = read(page.key)
  page.english = english
  parse(page, source)
}

// ---------- links ----------
const lostAnchors = new Set()
const outside = new Set()
const resolver = (page) => (href) => {
  // /docs/13.x/page#x, the same on https://laravel.com with or without the version, and "page" alone
  const m = /^(?:(?:https:\/\/laravel\.com)?\/docs\/(?:([\d.]+x|master)\/)?)?([\w-]+)?\/?(?:#(.*))?$/.exec(href)
  const own = href.startsWith('#')
  const target = own ? page : m && (!m[1] || m[1] === VERSION) && pages.get(m[2])
  if (!target) {
    if (m?.[2] === 'license') return `${BASE}/LICENSE.txt`
    if (!href.startsWith('/')) return href
    outside.add(`${page.key} → ${href}`)
    return 'https://laravel.com' + href
  }
  const hash = own ? href.slice(1) : m[3]
  if (!hash) return target.href
  if (target.anchors.has(decodeURIComponent(hash))) return (own ? '' : target.href) + '#' + hash
  lostAnchors.add(`${page.key} → ${href}`)
  return target.href
}

// ---------- write ----------
const out = at('out')
rmSync(out, { recursive: true, force: true })
const write = (file, text) => { mkdirSync(dirname(`${out}/${file}`), { recursive: true }); writeFileSync(`${out}/${file}`, text) }

const item = ({ text, page: p }, page) => `<li><a href="${p.href}"${p === page ? ' aria-current="page"' : ''}>${inline(text)}</a></li>`
const sidebar = (page) => '<nav aria-label="الصفحات">' + sections.map((s) => s.href
  ? `<p><a href="${s.href}">${inline(s.title)}</a></p>`
  : `<details${s === page.section ? ' open' : ''}><summary>${inline(s.title)}</summary><ul>${s.links.map((l) => item(l, page)).join('')}</ul></details>`).join('') + '</nav>'

const html = all.map((page, i) => {
  const { text, toc } = render(page, resolver(page))
  const step = (p, cls, name) => (p ? `<a class="${cls}" href="${p.href}"><small>${name}</small>${inline(p.title)}</a>` : '<span></span>')
  const lang = page.english ? ' lang="en" dir="ltr"' : ''
  const body = `<p class="crumb" data-pagefind-ignore>${inline(page.section.title)}</p>
<article data-pagefind-body data-pagefind-meta="section:${esc(page.section.title)}"${lang}>
<h1>${inline(page.title)}</h1>
${toc && `<details class="toc-small" data-pagefind-ignore><summary lang="ar" dir="rtl">في هذه الصفحة</summary>${toc}</details>`}
${text}
</article>
<nav class="steps" aria-label="الصفحة السابقة والتالية">${step(all[i - 1], 'prev', 'السابق')}${step(all[i + 1], 'next', 'التالي')}</nav>`
  return [page, {
    title: page.title, description: page.description, path: page.url, original: page.own ? ORIGINAL : `${ORIGINAL}/${page.key}`, sidebar: sidebar(page), body,
    toc: toc && `<nav class="toc" aria-label="في هذه الصفحة"><h2>في هذه الصفحة</h2><div${lang}>${toc}</div></nav>`,
  }]
})

cpSync(at('assets'), `${out}/assets`, { recursive: true })
cpSync(at('../LICENSE'), `${out}/LICENSE.txt`)
const style = readFileSync(at('assets/style.css'), 'utf8') + colourCss()
write('assets/style.css', style)
write('assets/stats.js', readFileSync(at('assets/stats.js'), 'utf8').replace('__HOST__', HOST))
const version = createHash('sha256').update(style + readFileSync(at('assets/client.js'), 'utf8')).digest('hex').slice(0, 8)

for (const [page, parts] of html) write(page.url.slice(1) + 'index.html', layout({ ...parts, version }))

const link = (key, cls = '') => `<a${cls && ` class="${cls}"`} href="${pages.get(key).href}">`
write('index.html', layout({
  title: 'توثيق Laravel بالعربية', path: '/', original: ORIGINAL, version,
  description: 'ترجمة عربية غير رسمية لتوثيق Laravel: البدء، والأساسيات، وقواعد البيانات، والاختبار، والحزم.',
  body: `<div class="home"><h1>توثيق Laravel بالعربية</h1>
<p>Laravel إطار عمل بلغة PHP لبناء تطبيقات الويب. تجد هنا توثيق الإصدار <bdi dir="ltr">${VERSION}</bdi> باللغة العربية: خطوات البدء، والأساسيات، وقواعد البيانات، والاختبار، والحزم الرسمية.</p>
<p class="actions">${link('installation', 'main')}ابدأ بالتثبيت</a>${link('releases')}ما الجديد في هذا الإصدار</a></p>
<div class="index">${sections.filter((s) => s.links).map((s) => `<section><h2>${inline(s.title)}</h2><ul>${s.links.map((l) => item(l)).join('')}</ul></section>`).join('')}</div></div>`,
}))
write('404.html', layout({
  title: 'الصفحة غير موجودة', description: 'الصفحة غير موجودة', path: '', original: ORIGINAL, version,
  body: `<div class="home"><h1>الصفحة غير موجودة</h1><p>ربما تغيّر عنوانها، أو كُتب الرابط خطأً.</p><p class="actions"><a class="main" href="${BASE}/">الصفحة الرئيسية</a><a href="${ORIGINAL}" data-original>ابحث عنها في الأصل الإنجليزي</a></p></div>`,
}))
write('.nojekyll', '')
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${['/', ...all.map((p) => p.url)].map((u) => `<url><loc>${SITE}${u}</loc></url>`).join('')}</urlset>\n`)
writeFileSync(at('../README.md'), readFileSync(at('README.template.md'), 'utf8')
  .replace(/\{\{(\w+)\}\}/g, (_, k) => ({ SITE, REPO, BASE, COMMIT, SHORT: COMMIT.slice(0, 8), VERSION, DIR: REPO.split('/').pop() })[k]))

const { index } = await pagefind.createIndex({ forceLanguage: 'ar' })
const { page_count, errors } = await index.addDirectory({ path: out })
problems.push(...errors)
await index.writeFiles({ outputPath: `${out}/pagefind` })
await pagefind.close()

// ---------- report ----------
if (existsSync(at('../upstream/.git'))) {
  const now = execFileSync('git', ['-C', at('../upstream'), 'log', '-1', '--format=%H %cd', '--date=format-local:%Y-%m-%d'], { env: { ...process.env, TZ: 'UTC' }, encoding: 'utf8' }).trim()
  if (now !== `${COMMIT} ${SOURCE_DATE}`) problems.push(`UPSTREAM_COMMIT and SOURCE_DATE say ${COMMIT} ${SOURCE_DATE}, ../upstream is at ${now}`)
}
const english = [...(menu.english ? ['documentation'] : []), ...all.filter((p) => p.english).map((p) => p.key)]
console.log(`pages: ${all.length}, files read for search: ${page_count}`)
console.log(`still in English: ${english.length} files`)
console.log(`links to pages we do not have, sent to laravel.com: ${outside.size}${[...outside].map((x) => '\n  ' + x).join('')}`)
console.log(`#anchors missing in the docs themselves, links kept without them: ${lostAnchors.size}${[...lostAnchors].map((x) => '\n  ' + x).join('')}`)
problems.push(...check(out))
if (process.argv.includes('--strict')) problems.push(...english.map((k) => `${k}: still in English`))
if (problems.length) {
  console.error(`\n${problems.length} problems:\n${problems.join('\n')}`)
  process.exit(1)
}
