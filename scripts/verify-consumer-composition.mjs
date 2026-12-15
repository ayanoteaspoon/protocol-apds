/** Validate the neutral packed-library fixture in a disposable consumer.
 * node scripts/verify-consumer-composition.mjs /absolute/consumer/dist /absolute/output
 * Uses the existing playwright-core dev dependency; serves static build artifacts only.
 */
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { existsSync, mkdirSync, writeFileSync, createReadStream } from 'node:fs'
import { resolve, join, extname } from 'node:path'
import { chromium } from 'playwright-core'

const dir = resolve(process.argv[2] ?? '')
const out = resolve(process.argv[3] ?? 'composition-results')
assert(existsSync(join(dir, 'apds-validation.html')), 'Build the neutral fixture in a disposable consumer first')
mkdirSync(out, { recursive: true })
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' }
let validationWorker = ''
const server = createServer((req, res) => {
  const pathname = decodeURIComponent(new URL(req.url, 'http://local').pathname)
  if (pathname === '/validation-worker.js') { res.setHeader('content-type', 'text/javascript'); res.end(validationWorker); return }
  const file = resolve(dir, `.${pathname === '/' ? '/index.html' : pathname}`)
  if (!file.startsWith(`${dir}/`) || !existsSync(file)) { res.writeHead(404); res.end(); return }
  res.setHeader('content-type', mime[extname(file)] ?? 'application/octet-stream')
  createReadStream(file).pipe(res)
})
await new Promise(done => server.listen(0, '127.0.0.1', done))
const url = `http://127.0.0.1:${server.address().port}`
const browser = await chromium.launch()
const rows = []
try {
  for (const width of [393, 1440]) for (const theme of ['light', 'dark']) for (const density of ['comfortable', 'compact']) for (const coarse of [false, true]) {
    const context = await browser.newContext({ viewport: { width, height: width === 393 ? 852 : 900 }, hasTouch: coarse, reducedMotion: 'reduce' })
    await context.addInitScript(({ theme, density }) => {
      localStorage.setItem('apds-validation:theme', theme)
      localStorage.setItem('apds-validation:density', density)
    }, { theme, density })
    // No network dependency may hide in this fixture, including fonts.
    await context.route('**/*', route => route.request().url().startsWith(url) ? route.continue() : route.abort())
    const page = await context.newPage()
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()) })
    await page.goto(`${url}/apds-validation.html`)
    await page.getByRole('heading', { name: 'Compose across screen sizes' }).waitFor()
    await page.evaluate(() => document.fonts.ready)
    const facts = await page.evaluate(() => {
      const root = document.documentElement
      const grid = document.querySelector('.apds-grid')
      const body = document.querySelector('[data-testid="scroll-body"]')
      const nav = document.querySelector('.apds-bottom-bar')
      const submit = [...document.querySelectorAll('button')].find(x => x.textContent === 'Submit')
      const icon = document.querySelector('button[aria-label="Settings shortcut"]')
      const segment = document.querySelector('.apds-segmented')
      const ctx = document.createElement('canvas').getContext('2d')
      ctx.font = '24px "Clase B Symbols"'
      return {
        overflow: root.scrollWidth > innerWidth,
        coarse: matchMedia('(pointer: coarse)').matches,
        theme: root.classList.contains('dark') ? 'dark' : 'light', density: root.dataset.density,
        columns: getComputedStyle(grid).gridTemplateColumns.split(' ').length,
        gap: getComputedStyle(grid).gap,
        nestedInlineGap: getComputedStyle(document.querySelector('main .apds-inline')).gap,
        button: { width: submit.getBoundingClientRect().width, height: submit.getBoundingClientRect().height },
        iconButton: { width: icon.getBoundingClientRect().width, height: icon.getBoundingClientRect().height },
        bodyBottom: body.getBoundingClientRect().bottom, navTop: nav.getBoundingClientRect().top,
        navVisible: nav.getBoundingClientRect().height > 0,
        segmentedWidth: segment.getBoundingClientRect().width, parentWidth: segment.parentElement.getBoundingClientRect().width,
        iconFont: getComputedStyle(document.querySelector('.material-symbols-outlined')).fontFamily,
        homeLigatureWidth: ctx.measureText('home').width,
        externalResources: performance.getEntriesByType('resource').filter(x => !x.name.startsWith(location.origin)).map(x => x.name),
      }
    })
    assert.equal(facts.overflow, false)
    assert.equal(facts.coarse, coarse)
    assert.equal(facts.theme, theme)
    assert.equal(facts.density, density)
    assert.equal(facts.nestedInlineGap, '14px', 'nested spacing must not inherit outer responsive overrides')
    assert.equal(facts.columns, width === 393 ? 1 : 2)
    assert.equal(facts.navVisible, width === 393)
    assert.equal(facts.externalResources.length, 0)
    assert.match(facts.iconFont, /Clase B Symbols/)
    assert(Math.abs(facts.homeLigatureWidth - 24) < 1, 'offline home glyph must render as one icon, not ligature text')
    if (coarse) {
      for (const rect of [facts.button, facts.iconButton]) { assert(rect.height >= 44); assert(rect.width >= 44) }
    } else {
      assert.equal(facts.button.height, density === 'compact' ? 24.5 : 28)
      assert.equal(facts.iconButton.height, density === 'compact' ? 21 : 24.5)
    }
    if (width === 393) { assert(facts.bodyBottom <= facts.navTop + 1); assert(Math.abs(facts.segmentedWidth - facts.parentWidth) < 1) }
    else assert(facts.segmentedWidth < facts.parentWidth / 2, 'responsive segmented control must shrink inside a stretched Stack')
    const standard = page.getByRole('radio', { name: 'Standard delivery', exact: true })
    const express = page.getByRole('radio', { name: 'Express delivery', exact: true })
    await standard.focus()
    await page.keyboard.press('ArrowDown')
    await express.and(page.locator('[aria-checked="true"]')).waitFor()
    await page.keyboard.press('ArrowDown')
    await standard.and(page.locator('[aria-checked="true"]')).waitFor()
    await page.getByRole('checkbox', { name: 'Email updates' }).click()
    assert.equal(await page.getByRole('checkbox', { name: 'Email updates' }).getAttribute('aria-checked'), 'true')
    await page.getByRole('button', { name: 'Open settings', exact: true }).click()
    await page.getByRole('dialog').waitFor()
    await page.keyboard.press('Escape')
    await page.getByRole('dialog').waitFor({ state: 'hidden' })
    await page.waitForFunction(() => document.activeElement?.textContent === 'Open settings')
    await page.getByRole('button', { name: 'Save preferences', exact: false }).click()
    await page.getByText('Saved preferences', { exact: true }).waitFor()
    const toast = await page.locator('.apds-toast-viewport').boundingBox()
    if (width === 393) assert(toast.y + toast.height < facts.navTop, 'toast must clear bottom navigation')
    await page.locator('[data-testid="scroll-body"]').evaluate(node => { node.scrollTop = 0 })
    if (density === 'compact' && !coarse) await page.screenshot({ path: join(out, `${width}-${theme}.png`) })
    assert.deepEqual(errors, [])
    rows.push({ width, theme, density, coarse, ...facts, toastBottom: toast.y + toast.height, errors })
    await context.close()
  }
  // A service worker test harness proves the consumer's complete already-built page and custom font
  // can load with Chromium network offline. This worker is test-only, never added to the product.
  const context = await browser.newContext({ viewport: { width: 393, height: 852 } })
  const page = await context.newPage()
  const files = new Set(['/apds-validation.html'])
  page.on('response', response => { if (response.url().startsWith(url)) files.add(new URL(response.url()).pathname) })
  await page.goto(`${url}/apds-validation.html`)
  await page.getByRole('heading', { name: 'Compose across screen sizes' }).waitFor()
  await page.evaluate(() => document.fonts.ready)
  validationWorker = `self.addEventListener('install',event=>event.waitUntil(caches.open('validation').then(c=>c.addAll(${JSON.stringify([...files])})).then(()=>self.skipWaiting())));self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));self.addEventListener('fetch',event=>event.respondWith(caches.match(event.request).then(c=>c||fetch(event.request))));`
  await page.evaluate(async () => { await navigator.serviceWorker.register('/validation-worker.js'); await navigator.serviceWorker.ready; if (!navigator.serviceWorker.controller) await new Promise(resolve => navigator.serviceWorker.addEventListener('controllerchange', resolve, { once: true })) })
  await context.setOffline(true)
  await page.reload()
  await page.getByRole('heading', { name: 'Compose across screen sizes' }).waitFor()
  await page.evaluate(() => document.fonts.ready)
  assert.match(await page.locator('.material-symbols-outlined').first().evaluate(x => getComputedStyle(x).fontFamily), /Clase B Symbols/)
  rows.push({ offline: true, pageReload: 'pass', customFont: 'pass', note: 'Test-only precache worker; consumer PWA update lifecycle is outside APDS' })
  await context.close()
  writeFileSync(join(out, 'results.json'), JSON.stringify(rows, null, 2))
  console.log(`PASS: ${rows.length - 1} theme/density/pointer/viewport cases and offline reload`)
} finally { await browser.close(); await new Promise(done => server.close(done)) }
