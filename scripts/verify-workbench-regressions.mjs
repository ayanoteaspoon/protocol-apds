/** Compare existing chat and dense inventory contexts. No new consumer claims.
 * node scripts/verify-workbench-regressions.mjs /baseline/dist /candidate/dist /output
 */
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { existsSync, mkdirSync, createReadStream, writeFileSync } from 'node:fs'
import { resolve, join, extname } from 'node:path'
import { chromium } from 'playwright-core'
const out = resolve(process.argv[4] ?? 'workbench-results')
mkdirSync(out, { recursive: true })
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.webmanifest': 'application/manifest+json' }
const browser = await chromium.launch()
const results = []
try {
  for (const [label, input] of [['baseline', process.argv[2]], ['candidate', process.argv[3]]]) {
    assert(input, 'Pass baseline and candidate dist paths')
    const dir = resolve(input)
    const server = createServer((req, res) => {
      const file = resolve(dir, `.${new URL(req.url, 'http://local').pathname.replace(/\/$/, '/index.html')}`)
      if (!file.startsWith(`${dir}/`) || !existsSync(file)) { res.writeHead(404); res.end(); return }
      res.setHeader('content-type', mime[extname(file)] ?? 'application/octet-stream')
      createReadStream(file).pipe(res)
    })
    await new Promise(done => server.listen(0, '127.0.0.1', done))
    const url = `http://127.0.0.1:${server.address().port}`
    try {
      for (const theme of ['light', 'dark']) for (const density of ['comfortable', 'compact']) for (const coarse of [false, true]) for (const view of ['chat', 'inventory']) {
        const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, hasTouch: coarse, reducedMotion: 'reduce' })
        await context.addInitScript(({ theme, density }) => { localStorage.setItem('protocol-apds:theme', theme); localStorage.setItem('protocol-apds:density', density) }, { theme, density })
        const page = await context.newPage()
        const errors = []
        page.on('pageerror', error => errors.push(error.message))
        page.on('console', message => { if (message.type() === 'error') errors.push(message.text()) })
        await page.goto(url)
        await page.getByPlaceholder('Filter components...').waitFor()
        if (view === 'chat') {
          await page.locator('nav[aria-label="Main"] button').filter({ hasText: 'Chat' }).first().click()
          await page.getByPlaceholder('Start typing a prompt...').waitFor()
          await page.getByPlaceholder('Start typing a prompt...').fill('Composition regression check')
          assert.equal(await page.getByPlaceholder('Start typing a prompt...').inputValue(), 'Composition regression check')
        } else {
          await page.getByPlaceholder('Filter components...').fill('Data Table')
          await page.locator('table').waitFor()
          await page.locator('th button').filter({ hasText: 'Qty' }).click()
          assert(await page.locator('th[aria-sort]').filter({ hasText: 'Qty' }).count())
          await page.getByPlaceholder('Search SKU, item, warehouse…').fill('FE-')
          await page.waitForFunction(() => [...document.querySelectorAll('tbody tr')].every(row => row.textContent.includes('FE-')))
          await page.getByPlaceholder('Search SKU, item, warehouse…').fill('')
        }
        for (const width of [1440, 393]) {
          await page.setViewportSize({ width, height: width === 393 ? 852 : 900 })
          await page.evaluate(() => document.fonts.ready)
          await page.waitForFunction(() => document.documentElement.scrollWidth <= innerWidth)
          if (view === 'inventory') await page.locator('table').scrollIntoViewIfNeeded()
          const facts = await page.evaluate(view => {
            const shown = node => { const rect = node.getBoundingClientRect(); return rect.width > 0 && rect.height > 0 }
            const nodes = view === 'chat' ? [...document.querySelectorAll('main button')].filter(node => ['Edit turn', 'Attach file'].includes(node.getAttribute('aria-label'))) : [...document.querySelectorAll('tbody button[aria-label^="Actions for"]')]
            return {
              overflow: document.documentElement.scrollWidth > innerWidth,
              coarse: matchMedia('(pointer: coarse)').matches,
              buttons: nodes.filter(shown).map(node => ({ label: node.getAttribute('aria-label'), height: node.getBoundingClientRect().height, width: node.getBoundingClientRect().width })),
              rowHeights: [...document.querySelectorAll('tbody tr')].slice(0, 3).map(node => node.getBoundingClientRect().height),
              checkboxWidths: [...document.querySelectorAll('tbody button[role="checkbox"]')].slice(0, 3).map(node => node.getBoundingClientRect().width),
            }
          }, view)
          assert.equal(facts.overflow, false, `${label} ${view} ${width}`)
          assert.equal(facts.coarse, coarse)
          assert(facts.buttons.length > 0)
          if (label === 'candidate' && coarse) for (const rect of facts.buttons) { assert(rect.width >= 44); assert(rect.height >= 44) }
          if (label === 'candidate' && coarse && view === 'inventory') for (const w of facts.checkboxWidths) assert(w >= 44)
          if (!coarse && density === 'compact') await page.screenshot({ path: join(out, `${label}-${view}-${width}-${theme}.png`) })
          results.push({ label, view, width, theme, density, coarse, ...facts, errors: [...errors] })
          writeFileSync(join(out, 'results.json'), JSON.stringify(results, null, 2))
          assert.deepEqual(errors, [])
        }
        await context.close()
      }
    } finally { await new Promise(done => server.close(done)) }
  }
  for (const before of results.filter(row => row.label === 'baseline' && !row.coarse)) {
    const after = results.find(row => row.label === 'candidate' && row.view === before.view && row.width === before.width && row.theme === before.theme && row.density === before.density && !row.coarse)
    assert.deepEqual(after.buttons.map(x => [x.width, x.height]), before.buttons.map(x => [x.width, x.height]), 'desktop pointer button geometry must remain unchanged')
    assert.deepEqual(after.rowHeights, before.rowHeights, 'dense table rows must remain unchanged')
  }
  writeFileSync(join(out, 'results.json'), JSON.stringify(results, null, 2))
  console.log(`PASS: ${results.length} baseline/candidate chat and inventory cases; compact/comfortable desktop geometry unchanged`)
} finally { await browser.close() }
