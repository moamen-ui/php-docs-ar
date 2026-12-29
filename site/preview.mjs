// [PORT=4173] node preview.mjs: serves out/ under BASE the way GitHub Pages does.
import { createServer } from 'node:http'
import { readFileSync, statSync } from 'node:fs'
import { extname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { BASE } from './config.mjs'

const PORT = Number(process.env.PORT ?? 4173)
const out = fileURLToPath(new URL('out', import.meta.url))
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.json': 'application/json', '.xml': 'application/xml' }
createServer((req, res) => {
  const { pathname } = new URL(req.url, 'http://x')
  if (BASE && pathname === '/') return res.writeHead(302, { location: BASE + '/' }).end()
  let file = out + decodeURIComponent(pathname).replace(BASE, '')
  let status = 200
  try {
    if (statSync(file).isDirectory()) {
      if (!file.endsWith('/')) return res.writeHead(301, { location: pathname + '/' }).end()
      file += 'index.html'
    }
    statSync(file)
  } catch { file = `${out}/404.html`; status = 404 }
  res.writeHead(status, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' }).end(readFileSync(file))
}).listen(PORT, '127.0.0.1', () => console.log(`http://127.0.0.1:${PORT}${BASE}/`))
