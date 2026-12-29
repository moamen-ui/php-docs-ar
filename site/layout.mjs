// The page around the text.
import { readFileSync } from 'node:fs'
import { BASE, REPO, SITE, SOURCE_DATE, VERSION } from './config.mjs'

export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
export const isArabic = (s) => /[\u0600-\u06ff]/.test(s)
/** A title: English names are kept left to right. */
export const inline = (s) => (isArabic(s) ? esc(s) : `<bdi dir="ltr">${esc(s)}</bdi>`)

export const COMMIT = readFileSync(new URL('../UPSTREAM_COMMIT', import.meta.url), 'utf8').trim()
const DATE = new Intl.DateTimeFormat('ar-EG-u-nu-latn', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(SOURCE_DATE))
export const ORIGINAL = `https://laravel.com/docs/${VERSION}`

const ICON = {
  search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>',
  menu: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
  theme: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 000 16z" fill="currentColor"/></svg>',
}

const THEME = `(()=>{let t;try{t=localStorage.getItem('${BASE}:theme')}catch{}document.documentElement.dataset.theme=t==='light'||t==='dark'?t:(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light')})()`

export function layout({ title, description, path, original, body, sidebar = '', toc = '', version }) {
  const full = path === '/' ? title : `${title} | توثيق Laravel بالعربية`
  const v = `?v=${version}`
  return `<!doctype html>
<html lang="ar" dir="rtl" data-theme="light" data-base="${BASE}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(full)}</title>
<meta name="description" content="${esc(description)}">
${path ? `<link rel="canonical" href="${SITE}${path}">
<meta property="og:url" content="${SITE}${path}">` : '<meta name="robots" content="noindex">'}
<meta property="og:title" content="${esc(full)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:type" content="website">
<meta property="og:locale" content="ar">
<link rel="icon" href="${BASE}/assets/icon.svg" type="image/svg+xml">
<link rel="preload" href="${BASE}/assets/fonts/thmanyahsans-Regular.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${BASE}/assets/style.css${v}">
<script>${THEME}</script>
<script src="${BASE}/assets/client.js${v}" defer></script>
</head>
<body>
<a class="skip" href="#main">انتقل إلى المحتوى</a>
<p class="unofficial">ترجمة عربية غير رسمية من المجتمع، مبنية على نسخة <a href="https://github.com/laravel/docs/tree/${COMMIT}">${DATE} (<bdi dir="ltr">${COMMIT.slice(0, 8)}</bdi>)</a>. الأصل على <a href="${original}" dir="ltr">laravel.com</a></p>
<header class="top">
${sidebar && `<button type="button" class="icon menu" data-menu aria-expanded="false" aria-controls="sidebar" aria-label="القائمة">${ICON.menu}</button>`}
<a class="name" href="${BASE}/">توثيق Laravel بالعربية</a>
<span class="release" dir="ltr">${VERSION}</span>
<button type="button" class="search" data-search aria-label="ابحث في التوثيق">${ICON.search}<span>ابحث في التوثيق</span><kbd dir="ltr">Ctrl K</kbd></button>
<button type="button" class="icon" data-theme-toggle aria-label="تبديل المظهر الفاتح والداكن">${ICON.theme}</button>
</header>
<div class="${sidebar ? 'docs' : 'plain'}">
${sidebar && `<aside id="sidebar" class="sidebar" aria-label="صفحات التوثيق">${sidebar}</aside>`}
<main id="main">
${body}
</main>
${toc}
</div>
<footer class="foot">
<p>مشروع مستقل لا يتبع Laravel ولم يعتمده فريقه. Laravel علامة تجارية لمالكها. النص الأصلي من إعداد Taylor Otwell والمساهمين، بموجب رخصة <a href="${BASE}/LICENSE.txt">MIT</a>. خط ثمانية ملك لثمانية ولا تشمله هذه الرخصة.</p>
<p>تُرجم بأدوات الذكاء الاصطناعي ضمن مشروع <a href="https://github.com/moamen-ui/taareeb">تعريب</a>. وجدت خطأ؟ <a href="${REPO}/issues">أبلغنا به</a>. نعدّ الزيارات بأداة GoatCounter دون ملفات تعريف ارتباط.</p>
</footer>
<script defer src="${BASE}/assets/stats.js"></script>
</body>
</html>
`
}
