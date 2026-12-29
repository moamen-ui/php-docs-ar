// One page of the docs: Laravel's Markdown → HTML tree, and the changes the site needs in it.
import { unified } from 'unified'
import remarkParse from 'remark-parse'
import remarkGfm from 'remark-gfm'
import remarkRehype from 'remark-rehype'
import rehypeRaw from 'rehype-raw'
import rehypeStringify from 'rehype-stringify'
import { takeCode } from './code.mjs'
import { isArabic } from './layout.mjs'

const markdown = unified().use(remarkParse).use(remarkGfm)
const html = unified().use(remarkRehype, { allowDangerousHtml: true }).use(rehypeRaw)
const output = unified().use(rehypeStringify, { characterReferences: { useNamedReferences: true } })

const el = (tagName, properties, ...children) => ({ type: 'element', tagName, properties, children })
const words = (value) => ({ type: 'text', value })
const blank = (n) => n.type === 'text' && !n.value.trim()
const HEADING = /^h[1-6]$/
const BLOCK = ['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'td', 'th', 'p', 'li']
const INLINE = ['a', 'strong', 'em']
const NOTE = { NOTE: ['note', 'ملاحظة'], WARNING: ['warn', 'تنبيه'], TIP: ['note', 'نصيحة'], IMPORTANT: ['warn', 'مهم'], CAUTION: ['warn', 'تحذير'] }

export const toText = (n) => (n.type === 'text' ? n.value : (n.children ?? []).map(toText).join(''))
export function walk(node, fn) {
  fn(node)
  for (const c of node.children ?? []) walk(c, fn)
}
const find = (node, test) => { let hit; walk(node, (n) => { if (!hit && test(n)) hit = n }); return hit }

/** <a name="x"></a> above a heading becomes the id of the heading; anywhere else it stays as an id. */
function names(node) {
  const isName = (n) => n.tagName === 'a' && n.properties.name && !n.properties.href
  let waiting = []
  const kids = []
  const span = (id) => el('span', { id })
  for (const c of node.children ?? []) {
    if (c.tagName === 'p' && c.children.some(isName) && c.children.every((x) => blank(x) || (isName(x) && !x.children.length))) {
      waiting.push(...c.children.filter(isName).map((x) => x.properties.name))
      continue
    }
    if (waiting.length && !blank(c)) {
      if (HEADING.test(c.tagName)) {
        c.properties.id = waiting.shift()
        c.children.unshift(...waiting.map(span)) // a second name of the same heading
      } else kids.push(...waiting.map(span))
      waiting = []
    }
    if (isName(c)) { c.properties = { id: c.properties.name } }
    names(c)
    kids.push(c)
  }
  if (node.children) node.children = [...kids, ...waiting.map(span)]
}

/** Parses a page. Sets: title, description, tree, toc (a list or null), anchors, blocks. */
export function parse(page, source) {
  page.blocks = []
  const md = markdown.parse(source)
  takeCode(md, page.blocks, page.key)
  const tree = html.runSync(md)
  names(tree)

  walk(tree, (n) => {
    if (!n.children) return
    n.children = n.children.flatMap((c) => {
      const cls = c.properties?.className ?? []
      if (c.type === 'comment' || c.tagName === 'style') return [] // our style.css has these rules
      if (cls.includes('version-colors')) return [] // key to row colours that only laravel.com has
      if (cls.includes('overflow-auto')) return c.children // every table gets its own scroll box below
      if (c.tagName === 'div' && c.properties.id) { c.properties.className = [c.properties.id]; delete c.properties.id } // homestead.md has one id twice
      return [c]
    })
    // "#### `after()` {.collection-method}"
    const last = n.children.at(-1)
    const m = HEADING.test(n.tagName) && last?.type === 'text' && /\s*\{((?:\s*\.[\w-]+)+)\s*\}\s*$/.exec(last.value)
    if (m) {
      last.value = last.value.slice(0, m.index)
      n.properties.className = m[1].trim().split(/\s*\./).filter(Boolean)
    }
    // "> [!NOTE]"
    if (n.tagName === 'blockquote') {
      const p = n.children.find((c) => !blank(c))
      const first = p?.children?.[0]
      const mark = first?.type === 'text' && /^\[!(\w+)\]\s*/.exec(first.value)
      if (!mark) return
      if (!NOTE[mark[1]]) throw new Error(`${page.key}: unknown box [!${mark[1]}]`)
      const [name, label] = NOTE[mark[1]]
      first.value = first.value.slice(mark[0].length)
      if (p.children[1]?.tagName === 'br' && !first.value) p.children.splice(0, 2)
      if (!p.children.some((c) => !blank(c))) n.children.splice(n.children.indexOf(p), 1)
      Object.assign(n, { tagName: 'div', properties: { className: ['box', name], role: 'note' } })
      n.children.unshift(el('p', { className: ['label'], lang: 'ar', dir: 'rtl' }, words(label)))
    }
  })

  const h1 = tree.children.findIndex((c) => c.tagName === 'h1')
  if (h1 < 0) throw new Error(`${page.key}: no # title`)
  page.title = toText(tree.children.splice(h1, 1)[0]).trim()
  // The list of #links above the first section is the table of contents.
  const top = tree.children.findIndex((c) => HEADING.test(c.tagName))
  const list = tree.children.findIndex((c) => c.tagName === 'ul')
  page.toc = list >= 0 && list < (top < 0 ? Infinity : top) && find(tree.children[list], (n) => n.tagName === 'a')?.properties.href?.startsWith('#')
    ? tree.children.splice(list, 1)[0] : null

  const text = tree.children.filter((c) => c.tagName === 'p').map((c) => toText(c).replace(/\s+/g, ' ').trim()).find((t) => t.length > 40) ?? page.title
  page.description = text.length > 170 ? text.slice(0, 170).replace(/\s+\S*$/, '') + '…' : text
  page.anchors = new Set()
  walk(tree, (n) => { if (n.properties?.id) page.anchors.add(n.properties.id) })
  page.tree = tree
}

/** English-only pieces inside Arabic text keep their own direction. */
function direction(tree) {
  const own = (n) => (n.tagName === 'code' ? '' : n.children ? n.children.map(own).join('') : toText(n))
  walk(tree, (n) => {
    const inline = INLINE.includes(n.tagName)
    if (!inline && !BLOCK.includes(n.tagName)) return
    const text = own(n)
    if (isArabic(text) || !(inline ? /[A-Za-z0-9]/ : /[A-Za-z]/).test(text)) return
    if (inline) n.properties.dir = 'ltr'
    else if (!n.children.some((c) => ['p', 'ul', 'ol', 'code-block', 'div', 'bdi'].includes(c.tagName))) n.children = [el('bdi', { dir: 'ltr' }, ...n.children)]
  })
}

/** `resolve(href)` gives the final address of a link. */
export function render(page, resolve) {
  const tree = page.tree
  if (!page.english) for (const t of [tree, page.toc]) if (t) direction(t)
  for (const t of [tree, page.toc]) if (t) walk(t, (n) => {
    const p = n.properties
    if (n.tagName === 'a' && p.href) p.href = resolve(p.href)
    if (n.tagName === 'code') p.dir = 'ltr'
    if (n.tagName === 'img') { p.loading = 'lazy'; p.alt ||= `لقطة شاشة: ${page.title}` }
    if (p?.className?.includes('collection-method-list') && !isArabic(toText(n))) p.dir = 'ltr'
    if (HEADING.test(n.tagName) && p.id)
      n.children.push(el('a', { className: ['anchor'], href: `#${p.id}`, ariaLabel: 'رابط هذا القسم', 'data-pagefind-ignore': '' }, words('#')))
    if (n.children && !p?.className?.includes('table')) n.children = n.children.map((c) => (c.tagName === 'table' ? el('div', { className: ['table'], tabIndex: 0 }, c) : c))
  })
  return {
    text: output.stringify(tree).replace(/<code-block n="(\d+)"><\/code-block>/g, (_, i) => page.blocks[i]),
    toc: page.toc ? output.stringify(page.toc) : '',
  }
}
