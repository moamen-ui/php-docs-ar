const root = document.documentElement
const base = root.dataset.base
const $ = (s, el = document) => el.querySelector(s)
const $$ = (s, el = document) => [...el.querySelectorAll(s)]
const load = (k) => { try { return localStorage.getItem(`${base}:${k}`) } catch { return null } }
const save = (k, v) => { try { localStorage.setItem(`${base}:${k}`, v) } catch {} }

// ---- theme ----
$('[data-theme-toggle]').onclick = () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark'
  save('theme', root.dataset.theme)
}

// ---- menu on small screens ----
const menu = $('[data-menu]')
const showCurrent = () => {
  const bar = $('.sidebar')
  const here = $('[aria-current=page]', bar)
  if (here) bar.scrollTop += here.getBoundingClientRect().top - bar.getBoundingClientRect().top - bar.clientHeight / 3
}
const openMenu = (open) => {
  root.classList.toggle('menu-open', open)
  if (open) showCurrent()
  menu.setAttribute('aria-expanded', open)
}
if (menu) {
  menu.onclick = () => openMenu(!root.classList.contains('menu-open'))
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && root.classList.contains('menu-open')) { openMenu(false); menu.focus() }
  })
  showCurrent()
}

// ---- code: tabs, remembered across pages; copy ----
// The names chosen so far, last one first. Each block shows the first of them that it has.
let chosen = (load('tabs') ?? '').split('|').filter(Boolean)
function showTabs() {
  for (const box of $$('[data-tabs]')) {
    const value = chosen.find((v) => $$('[role=tab]', box).some((t) => t.dataset.value === v))
    if (!value) continue
    for (const el of $$('[data-value]', box)) {
      const on = el.dataset.value === value
      if (el.getAttribute('role') === 'tab') {
        el.setAttribute('aria-selected', on)
        el.tabIndex = on ? 0 : -1
      } else el.hidden = !on
    }
  }
}
showTabs()
try { if (location.hash) document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView() } catch {} // blocks above may have changed height; a malformed #hash is ignored

addEventListener('click', async (e) => {
  const tab = e.target.closest('[role=tab]')
  if (tab) {
    const top = tab.getBoundingClientRect().top
    chosen = [tab.dataset.value, ...chosen.filter((v) => v !== tab.dataset.value)]
    save('tabs', chosen.join('|'))
    showTabs()
    scrollBy(0, tab.getBoundingClientRect().top - top) // blocks above may have changed height
  }
  const copy = e.target.closest('[data-copy]')
  if (copy) {
    const box = copy.closest('.code')
    const pre = $$('pre', box).find((p) => !p.closest('[hidden]'))
    await navigator.clipboard.writeText($$('.line:not(.remove)', pre).map((l) => l.textContent).join('\n'))
    copy.textContent = 'نُسخ'
    setTimeout(() => { copy.textContent = 'نسخ' }, 1500)
  }
})
addEventListener('keydown', (e) => {
  const tab = e.target.closest?.('[role=tab]')
  if (!tab || !['ArrowLeft', 'ArrowRight'].includes(e.key)) return
  const next = e.key === 'ArrowRight' ? tab.nextElementSibling : tab.previousElementSibling
  if (next) { next.click(); next.focus() }
})

// ---- contents: mark the section being read ----
const toc = new Map($$('.toc a').map((a) => [decodeURIComponent(a.hash.slice(1)), a]))
if (toc.size) {
  const heads = [...toc.keys()].map((id) => document.getElementById(id)).filter(Boolean)
  const mark = () => {
    const now = heads.findLast((h) => h.getBoundingClientRect().top < 140) ?? heads[0]
    for (const [id, a] of toc) a.toggleAttribute('data-on', id === now?.id)
  }
  addEventListener('scroll', mark, { passive: true })
  mark()
}

// ---- 404: the same address on the original site ----
const original = $('[data-original]')
if (original && location.pathname.startsWith(`${base}/docs/`)) original.href += location.pathname.slice(`${base}/docs`.length).replace(/\/$/, '')

// ---- search ----
let pagefind
const engine = () => (pagefind ??= import(`${base}/pagefind/pagefind.js`).then(async (p) => {
  await p.options({ baseUrl: `${base}/`, excerptLength: 22 })
  return p
}).catch((e) => { pagefind = null; throw e }))

const dialog = document.createElement('dialog')
dialog.className = 'finder'
dialog.setAttribute('aria-label', 'بحث')
dialog.innerHTML = `<form role="search"><input type="search" dir="auto" autocomplete="off" spellcheck="false" maxlength="128" placeholder="ابحث في التوثيق" aria-label="ابحث في التوثيق"><button type="button">إغلاق</button></form><div class="hits"></div><p class="status" role="status"></p>`
document.body.append(dialog)
const input = $('input', dialog)
const hits = $('.hits', dialog)
const status = $('.status', dialog)
const say = (text) => { const p = document.createElement('p'); p.textContent = text; hits.replaceChildren(p); status.textContent = text }

function openSearch() {
  if (dialog.open) return
  dialog.showModal()
  input.select()
  if (!input.value) say('اكتب كلمة للبحث في التوثيق')
  engine().catch(() => {})
}
$('[data-search]').onclick = openSearch
$('button', dialog).onclick = () => dialog.close()
dialog.onclick = (e) => { if (e.target === dialog || e.target.closest('a')) dialog.close() }
$('form', dialog).onsubmit = (e) => { e.preventDefault(); $('a[data-on]', hits)?.click() }
addEventListener('keydown', (e) => {
  const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)
  if (((e.code === 'KeyK' || e.key?.toLowerCase() === 'k') && (e.ctrlKey || e.metaKey)) || (e.key === '/' && !typing)) { e.preventDefault(); openSearch() }
})
if (/Mac|iPhone|iPad/.test(navigator.platform)) $('.search kbd').textContent = '⌘ K'

let turn = 0
input.oninput = async () => {
  const mine = ++turn
  for (const a of $$('a[data-on]', hits)) a.removeAttribute('data-on')
  const text = input.value.trim()
  if (!text) return say('اكتب كلمة للبحث في التوثيق')
  await new Promise((r) => setTimeout(r, 150))
  if (mine !== turn) return
  try {
    const { results } = await (await engine()).search(text)
    const pages = await Promise.all(results.slice(0, 8).map((r) => r.data()))
    if (mine !== turn) return
    if (!pages.length) return say(`لا توجد نتائج لـ «${text}»`)
    hits.replaceChildren(...pages.map((page) => {
      const box = document.createElement('section')
      const title = document.createElement('h3')
      title.innerHTML = '<bdi></bdi> <small></small>'
      $('bdi', title).textContent = page.meta.title
      $('small', title).textContent = page.meta.section ?? ''
      box.append(title, ...page.sub_results.slice(0, 3).map((hit) => {
        const a = document.createElement('a')
        a.href = hit.url
        a.innerHTML = `<b><bdi></bdi></b><span dir="auto">${hit.excerpt}</span>` // Pagefind escapes the text and adds only <mark>
        $('bdi', a).textContent = hit.title.replace(/#$/, '')
        return a
      }))
      return box
    }))
    const links = $$('a', hits)
    links[0].toggleAttribute('data-on', true)
    status.textContent = `${links.length} نتائج`
    hits.scrollTop = 0
  } catch { say('تعذّر تحميل البحث. حاول مرة أخرى.') }
}
const mark = (a) => {
  for (const x of $$('a[data-on]', hits)) x.removeAttribute('data-on')
  a?.toggleAttribute('data-on', true)
}
hits.addEventListener('focusin', (e) => { if (e.target.closest('a')) mark(e.target.closest('a')) })
dialog.addEventListener('keydown', (e) => {
  const links = $$('a', hits)
  const i = links.indexOf(document.activeElement)
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault()
    if (!links.length) return
    const to = e.key === 'ArrowDown' ? i + 1 : i - 1
    if (to < 0) { mark(null); input.focus(); return }
    if (to >= links.length) return
    links[to].focus()
    links[to].scrollIntoView({ block: 'nearest' })
  } else if (i >= 0 && !e.ctrlKey && !e.metaKey && !e.altKey && ((e.key.length === 1 && e.key !== ' ') || e.key === 'Backspace')) {
    input.focus() // typing from a result goes back to the search box
  }
})
