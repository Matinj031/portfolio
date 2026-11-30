#!/usr/bin/env node
/**
 * Production smoke check: every critical URL must answer HTTP 200.
 *
 * Usage:
 *   pnpm smoke                                  # https://matinjahi.netlify.app
 *   BASE_URL=https://deploy-preview-1--site.netlify.app pnpm smoke
 *
 * No dependencies (Node 18+ fetch). Exits 1 if any check fails.
 */
import process from 'node:process'

const BASE_URL = (process.env.BASE_URL || 'https://matinjahi.netlify.app').replace(/\/$/, '')
const TIMEOUT_MS = 15_000

const CHECKS = [
  { path: '/', what: 'Home (en)' },
  { path: '/fa/', what: 'Home (fa)' },
  { path: '/projects/', what: 'Projects (en)' },
  { path: '/fa/projects/', what: 'Projects (fa)' },
  { path: '/sitemap_index.xml', what: 'Sitemap index' },
  { path: '/robots.txt', what: 'robots.txt' },
  { path: '/Matin-Jahi-Resume.pdf', what: 'Resume PDF' },
  // Netlify Forms detection file for the contact form (public/__forms.html).
  { path: '/__forms.html', what: 'Netlify Forms detection', mustContain: 'name="contact"' },
]

async function check({ path, mustContain }) {
  const started = Date.now()
  try {
    const res = await fetch(BASE_URL + path, {
      redirect: 'follow',
      headers: { 'user-agent': 'portfolio-smoke-check' },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
    const ms = Date.now() - started
    const finalPath = new URL(res.url).pathname
    // A redirect to a different page (e.g. a login wall) is a failure even if
    // that page answers 200. A trailing-slash-only redirect is fine.
    const samePage = finalPath.replace(/\/$/, '') === path.replace(/\/$/, '')
    let note = res.redirected ? `redirected to ${finalPath}` : ''
    let ok = res.status === 200 && samePage
    if (ok && mustContain) {
      const body = await res.text()
      if (!body.includes(mustContain)) {
        ok = false
        note = `missing ${mustContain}`
      }
    }
    return { status: res.status, ms, ok, note }
  }
  catch (error) {
    return { status: 0, ms: Date.now() - started, ok: false, note: error.name === 'TimeoutError' ? 'timeout' : error.message }
  }
}

console.log(`Smoke check against ${BASE_URL}\n`)
const results = await Promise.all(CHECKS.map(async c => ({ ...c, ...(await check(c)) })))

const header = `${'RESULT'.padEnd(8)}${'HTTP'.padEnd(6)}${'TIME'.padEnd(9)}${'PATH'.padEnd(26)}CHECK`
console.log(header)
console.log('-'.repeat(header.length + 10))
for (const r of results) {
  console.log(
    `${(r.ok ? 'PASS' : 'FAIL').padEnd(8)}${String(r.status).padEnd(6)}${`${r.ms}ms`.padEnd(9)}${r.path.padEnd(26)}${r.what}${r.note ? ` (${r.note})` : ''}`,
  )
}

const failed = results.filter(r => !r.ok)
console.log(failed.length ? `\n${failed.length} of ${results.length} checks failed.` : `\nAll ${results.length} checks passed.`)
process.exit(failed.length ? 1 : 0)
