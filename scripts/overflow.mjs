#!/usr/bin/env node
/**
 * Mobile horizontal-overflow check for the contact page (en + fa).
 *
 * Usage:
 *   pnpm build && pnpm test:overflow             # serves .output/public itself
 *   BASE_URL=https://example.com pnpm test:overflow
 *
 * Uses playwright-core with the locally installed Google Chrome
 * (channel "chrome"); set CHROME_PATH to use another Chromium executable.
 *
 * Two assertions per page and width:
 *   1. document scrollWidth <= clientWidth (no horizontal scroll), and
 *   2. no visible text, link or form control extends past the viewport edge.
 * (2) matters because <main> on the contact page has overflow:hidden, which
 * clips overflowing content instead of making the page scroll, so (1) alone
 * would not catch it.
 */
import { createServer } from 'node:http'
import { existsSync } from 'node:fs'
import { readFile, stat } from 'node:fs/promises'
import { extname, join, normalize, resolve } from 'node:path'
import process from 'node:process'
import { chromium } from 'playwright-core'

const PATHS = ['/contact/', '/fa/contact/']
const WIDTHS = [320, 375, 412]
// Motion entrance animations on the page finish within ~1.6s.
const SETTLE_MS = 2500

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.pdf': 'application/pdf',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml',
}

/** Minimal static server for the prerendered build (no dependencies). */
function serveStatic(root) {
  const server = createServer(async (req, res) => {
    const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname)
    let file = normalize(join(root, pathname))
    if (!file.startsWith(root)) {
      res.writeHead(403).end()
      return
    }
    try {
      if ((await stat(file)).isDirectory())
        file = join(file, 'index.html')
      const body = await readFile(file)
      res.writeHead(200, { 'content-type': MIME[extname(file)] ?? 'application/octet-stream' }).end(body)
    }
    catch {
      res.writeHead(404, { 'content-type': 'text/plain' }).end('Not found')
    }
  })
  return new Promise(done => server.listen(0, '127.0.0.1', () => done(server)))
}

async function launchChrome() {
  const executablePath = process.env.CHROME_PATH
  try {
    return await chromium.launch(executablePath ? { executablePath } : { channel: 'chrome' })
  }
  catch (error) {
    console.error(
      '\nCould not launch Chrome for the overflow test.\n'
      + (executablePath
        ? `CHROME_PATH="${executablePath}" did not start.\n`
        : 'Google Chrome (stable) was not found on this machine.\n')
      + 'Install Google Chrome, or set CHROME_PATH to a Chromium-based browser executable.\n'
      + `\nUnderlying error: ${error.message.split('\n')[0]}\n`,
    )
    process.exit(2)
  }
}

/** Runs in the page: measures horizontal overflow and clipped content. */
function measure() {
  const doc = document.documentElement
  const viewport = doc.clientWidth
  const offenders = []
  const interactive = 'a, button, input, textarea, select, label'
  for (const el of document.body.querySelectorAll('*')) {
    if (el.closest('[aria-hidden="true"]'))
      continue
    const hasOwnText = [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())
    if (!hasOwnText && !el.matches(interactive))
      continue
    if (!el.checkVisibility({ opacityProperty: true, visibilityProperty: true }))
      continue
    const r = el.getBoundingClientRect()
    if (r.width === 0 || r.height === 0)
      continue
    if (r.right > viewport + 0.5 || r.left < -0.5) {
      const text = el.textContent.trim().replace(/\s+/g, ' ').slice(0, 40)
      offenders.push(`<${el.tagName.toLowerCase()}> "${text}" spans x=${Math.round(r.left)}..${Math.round(r.right)}`)
    }
  }
  return { scrollWidth: doc.scrollWidth, clientWidth: viewport, offenders }
}

let server
let baseUrl = process.env.BASE_URL?.replace(/\/$/, '')
if (!baseUrl) {
  const root = resolve('.output/public')
  if (!existsSync(join(root, 'index.html'))) {
    console.error('No build found at .output/public. Run `pnpm build` first, or set BASE_URL.')
    process.exit(2)
  }
  server = await serveStatic(root)
  baseUrl = `http://127.0.0.1:${server.address().port}`
}

const browser = await launchChrome()
const rows = []
try {
  for (const path of PATHS) {
    for (const width of WIDTHS) {
      const context = await browser.newContext({
        viewport: { width, height: 800 },
        isMobile: true,
        hasTouch: true,
        deviceScaleFactor: 2,
      })
      const page = await context.newPage()
      const response = await page.goto(baseUrl + path, { waitUntil: 'load' })
      await page.waitForTimeout(SETTLE_MS)
      const status = response?.status() ?? 0
      const m = status === 200 ? await page.evaluate(measure) : null
      const ok = status === 200 && m.scrollWidth <= m.clientWidth && m.offenders.length === 0
      rows.push({ path, width, status, ...m, ok })
      await context.close()
    }
  }
}
finally {
  await browser.close()
  server?.close()
}

console.log(`\nOverflow check against ${baseUrl}\n`)
console.log(`${'PATH'.padEnd(14)}${'WIDTH'.padEnd(7)}${'HTTP'.padEnd(6)}${'SCROLL/CLIENT'.padEnd(15)}${'CLIPPED'.padEnd(9)}RESULT`)
for (const r of rows) {
  const sc = r.scrollWidth == null ? '-' : `${r.scrollWidth}/${r.clientWidth}`
  const clipped = r.offenders == null ? '-' : String(r.offenders.length)
  console.log(`${r.path.padEnd(14)}${String(r.width).padEnd(7)}${String(r.status).padEnd(6)}${sc.padEnd(15)}${clipped.padEnd(9)}${r.ok ? 'PASS' : 'FAIL'}`)
}
for (const r of rows.filter(r => r.offenders?.length)) {
  console.log(`\n${r.path} @ ${r.width}px — content past the viewport edge:`)
  for (const o of r.offenders.slice(0, 10))
    console.log(`  ${o}`)
}

const failed = rows.filter(r => !r.ok).length
console.log(failed ? `\n${failed} of ${rows.length} checks failed.` : `\nAll ${rows.length} checks passed.`)
process.exit(failed ? 1 : 0)
