// Code blocks: highlighting, tabs (```php tab=Pest next to ```php tab=PHPUnit), line marks ([tl! add]).
import { createHighlighter } from 'shiki'
import { esc } from './layout.mjs'

const LANG = { text: 'txt', env: 'dotenv', dockerfile: 'docker' }
const highlighter = await createHighlighter({
  themes: ['github-light', 'github-dark'],
  langs: ['php', 'blade', 'shell', 'powershell', 'ini', 'dotenv', 'js', 'ts', 'jsx', 'tsx', 'vue', 'svelte', 'html', 'css', 'json', 'yaml', 'xml', 'sql', 'markdown', 'nginx', 'apache', 'docker'],
})

// Token colours become classes; the same few pairs repeat in every page.
const colours = new Map()
export const colourCss = () =>
  [...colours].map(([style, name]) => {
    const [light, dark] = ['light', 'dark'].map((t) =>
      style.split(';').filter((d) => d.startsWith(`--shiki-${t}`)).map((d) => d
        .replace(new RegExp(`^--shiki-${t}:`), 'color:').replace(new RegExp(`^--shiki-${t}-`), '')).join(';'))
    return `.${name}{${light}}[data-theme=dark] .${name}{${dark}}`
  }).join('\n')

// Torchlight marks: "// [tl! add]", "[tl! focus:start]" … "[tl! focus:end]", "[tl! highlight:3]" (this line and 3 more).
const MARK = /\s*(?:\/\/|#|<!--|\{\{--|\/\*)?\s*\[tl!\s*([^\]]+)\]\s*(?:-->|--\}\}|\*\/)?/
const STYLE = { add: 'add', '++': 'add', remove: 'remove', '--': 'remove', highlight: 'hl', '~~': 'hl', focus: 'focus', '**': 'focus' }

function marks(code, where) {
  const classes = [] // line number → class names
  const open = new Set()
  const put = (i, name) => (classes[i] ??= new Set()).add(name)
  const lines = code.split('\n').map((line, i) => {
    const m = MARK.exec(line)
    const closing = []
    for (const part of m ? m[1].trim().split(/\s+/) : []) {
      const [word, range] = part.split(':')
      const name = STYLE[word]
      if (!name) throw new Error(`${where}: unknown line mark [tl! ${m[1]}]`)
      if (range === 'start') open.add(name)
      else if (range === 'end') closing.push(name)
      else if (range !== undefined && !/^\d+$/.test(range)) throw new Error(`${where}: unsupported line mark range [tl! ${m[1]}]`)
      else for (let n = 0; n <= Number(range ?? 0); n++) put(i + n, name)
    }
    for (const name of open) put(i, name)
    closing.forEach((name) => open.delete(name))
    const text = m ? line.replace(MARK, '') : line
    // A few examples also have the sign itself in the text; the line style shows it already.
    return classes[i]?.has('add') || classes[i]?.has('remove') ? text.replace(/^[-+] /, '') : text
  })
  return { text: lines.join('\n'), classes }
}

function pre(node, where) {
  const { text, classes } = marks(node.value, where)
  const html = highlighter.codeToHtml(text, {
    lang: LANG[node.lang] ?? node.lang ?? 'txt',
    themes: { light: 'github-light', dark: 'github-dark' },
    defaultColor: false,
    transformers: [{ line(el, n) { for (const c of classes[n - 1] ?? []) this.addClassToHast(el, c) } }],
  })
  const some = (c) => classes.some((x) => x.has(c))
  const cls = [(some('add') || some('remove')) && 'diff', some('focus') && 'focused'].filter(Boolean).join(' ')
  return html
    .replace(/<pre [^>]*>/, `<pre dir="ltr" tabindex="0"${cls && ` class="${cls}"`}>`)
    .replace(/ style="(--shiki-[^"]*)"/g, (_, s) => {
      if (!colours.has(s)) colours.set(s, `k${colours.size}`)
      return ` class="${colours.get(s)}"`
    })
}

const COPY = '<button type="button" class="copy" data-copy>نسخ</button>'
const tabOf = (node) => /(?:^|\s)tab=(.+)$/.exec(node?.meta ?? '')?.[1].trim()

let count = 0
function tabs(items, where) {
  const id = `c${count++}`
  return `<div class="code" data-tabs><div class="bar" data-pagefind-ignore><div class="tabs" role="tablist" aria-label="اختر نسخة المثال">` +
    items.map((x, i) => `<button type="button" role="tab" id="${id}t${i}" aria-controls="${id}p${i}" aria-selected="${!i}"${i ? ' tabindex="-1"' : ''} data-value="${esc(x.tab)}">${esc(x.tab)}</button>`).join('') +
    `</div>${COPY}</div>` +
    items.map((x, i) => `<div role="tabpanel" id="${id}p${i}" aria-labelledby="${id}t${i}" data-value="${esc(x.tab)}"${i ? ' hidden data-pagefind-ignore' : ''}>${pre(x.node, where)}</div>`).join('') +
    '</div>'
}

/** Replaces the fences in a Markdown tree by <code-block n="…">; `blocks[n]` is the finished HTML. */
export function takeCode(tree, blocks, where) {
  const kids = tree.children ?? []
  for (let i = 0; i < kids.length; i++) {
    if (kids[i].type !== 'code') { takeCode(kids[i], blocks, where); continue }
    const items = []
    for (let n = kids[i]; n?.type === 'code' && tabOf(n) && !items.some((x) => x.tab === tabOf(n)); n = kids[i + items.length])
      items.push({ node: n, tab: tabOf(n) })
    const html = items.length ? tabs(items, where)
      : `<div class="code bare"><div class="bar" data-pagefind-ignore>${COPY}</div>${pre(kids[i], where)}</div>`
    kids.splice(i, items.length || 1, { type: 'html', value: `<code-block n="${blocks.push(html) - 1}"></code-block>` })
  }
}
