// Usage: node tests/e2e.mjs [baseUrl] [--shots]
// Drives an installed Chrome or Edge with playwright-core. Nothing is downloaded.
import { chromium } from 'playwright-core'
import { mkdirSync, readFileSync } from 'node:fs'

const base = process.argv.find(a => a.startsWith('http')) ?? 'http://localhost:4173/Business-Location-Intelligence-Studio/'
const shots = process.argv.includes('--shots')
const dir = 'tests/screenshots'; mkdirSync(dir, { recursive: true })
const browser = await chromium.launch({ channel: 'chrome', headless: true }).catch(() => chromium.launch({ channel: 'msedge', headless: true }))
let pass = 0; const fails = []
const ok = (c, msg) => { if (c) pass++; else { fails.push(msg); console.log('FAIL', msg) } }
const routes = ['', 'express', 'expedition', 'science', 'data', ...Array.from({ length: 18 }, (_, i) => `mission/${i}`), ...Array.from({ length: 7 }, (_, i) => `express/${i + 1}`)]

async function open(w, h, opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, acceptDownloads: true, permissions: ['clipboard-read', 'clipboard-write'], ...opts })
  const page = await ctx.newPage(); const errs = []
  page.on('console', m => m.type() === 'error' && errs.push(m.text())); page.on('pageerror', e => errs.push('pageerror ' + e.message))
  page.on('response', r => { if (r.status() >= 400 && r.url().startsWith(base)) errs.push(`${r.status()} ${r.url()}`) })
  return { ctx, page, errs }
}
const go = async (page, r) => { await page.goto(base + '#/' + r); await page.waitForSelector('main h1'); if (r.startsWith('mission')) await page.waitForSelector('.demo-c .ev', { timeout: 15000 }); await page.waitForTimeout(350) }

// 1. Every route, two viewports
for (const [w, h, label] of [[1440, 900, 'desktop'], [1180, 760, 'laptop'], [390, 844, 'mobile']]) {
  const { ctx, page, errs } = await open(w, h)
  for (const r of routes) {
    errs.length = 0; await go(page, r)
    const s = await page.evaluate(() => ({ over: document.documentElement.scrollWidth - innerWidth, katexErr: document.querySelectorAll('.katex-error').length, nan: [...document.querySelectorAll('svg *')].some(e => [...e.attributes].some(a => /NaN|undefined/.test(a.value))), text: /NaN|undefined|Infinity/.test([...document.querySelectorAll('main :not(pre):not(script)')].filter(e => !e.children.length && !e.closest('pre')).map(e => e.textContent).join(' ')) }))
    ok(s.over <= 1, `${label} ${r || 'home'}: horizontal overflow ${s.over}px`); ok(!s.katexErr, `${label} ${r}: KaTeX error`); ok(!s.nan, `${label} ${r}: NaN in SVG`); ok(!s.text, `${label} ${r}: NaN text`)
    const real = errs.filter(e => !/tile\.openstreetmap|ERR_/.test(e)); ok(!real.length, `${label} ${r}: console ${real.slice(0, 2).join(' | ')}`)
    if (shots && label !== 'laptop') { await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 700) { scrollTo(0, y); await new Promise(r => setTimeout(r, 40)) } scrollTo(0, 0) }); await page.waitForTimeout(200); await page.screenshot({ path: `${dir}/${label}_${(r || 'home').replace('/', '_')}.png`, fullPage: true }) }
  }
  await ctx.close()
}

// 2. Every control changes its demonstration
{
  const { ctx, page, errs } = await open(1440, 900); let n = 0
  const sig = sel => page.evaluate(s => { const c = document.querySelector(s); return [...c.querySelectorAll('svg')].map(e => e.innerHTML).join('') + [...c.querySelectorAll('.stat, .take, td, .who, .ct, .opts, .card-pick, .insights, .chips, .secs em')].map(e => e.textContent).join('|') }, sel)
  const settle = () => page.waitForTimeout(60)
  for (const r of [...Array.from({ length: 18 }, (_, i) => `mission/${i}`), 'science']) {
    await go(page, r); const roots = r === 'science' ? await page.$$eval('.mini', a => a.map((_, i) => i)) : [0]
    for (const k of roots) {
      const sel = r === 'science' ? `article:has(.mini) >> nth=${k}` : '.demo-c'
      const css = r === 'science' ? await page.evaluate(i => { const e = document.querySelectorAll('.mini')[i]; e.setAttribute('data-k', i); return `.mini[data-k="${i}"]` }, k) : '.demo-c'
      const sliders = await page.$$(`${css} input[type=range]`)
      for (let i = 0; i < sliders.length; i++) {
        const el = (await page.$$(`${css} input[type=range]`))[i]; if (!el) continue
        const lab = await el.evaluate(e => e.closest('.ctl').querySelector('label span').textContent); const a = await sig(css); let changed = false
        for (const key of ['End', 'Home']) { await el.focus(); await el.press(key); await settle(); if ((await sig(css)) !== a) { changed = true; break } }
        n++; ok(changed, `${r} ${css}: slider "${lab}" has no effect`)
        await el.evaluate((e, v) => { const s = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; s.call(e, v); e.dispatchEvent(new Event('input', { bubbles: true })) }, await el.evaluate(e => e.defaultValue || e.value)); await settle()
      }
      for (const [q, what] of [['.seg button[aria-pressed=false], .opts button[aria-pressed=false]', 'button'], ['.toggles button', 'toggle'], ['select', 'select'], ['.check input', 'check']]) {
        const count = (await page.$$(`${css} ${q}`)).length
        for (let i = 0; i < count; i++) {
          const el = (await page.$$(`${css} ${q}`))[i]; if (!el) continue; const a = await sig(css)
          if (what === 'select') await el.evaluate(e => { const s = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set; s.call(e, e.options[(e.selectedIndex + 1) % e.options.length].value); e.dispatchEvent(new Event('change', { bubbles: true })) }); else await el.evaluate(e => e.click())
          await settle(); const b = await sig(css); const live = await el.evaluate(e => e.closest('.ctl')?.querySelector('.ctl-l')?.textContent === 'Place').catch(() => false)
          n++; ok(a !== b || live, `${r} ${css}: ${what} ${i} has no effect`)
        }
      }
    }
    const bad = await page.evaluate(() => [...document.querySelectorAll('svg *')].some(e => [...e.attributes].some(a => /NaN|undefined|Infinity/.test(a.value)))); ok(!bad, `${r}: invalid SVG after interaction`)
  }
  ok(!errs.filter(e => !/tile|ERR_/.test(e)).length, 'console errors during interaction: ' + errs.slice(0, 2).join(' | ')); console.log(`${n} controls exercised`); await ctx.close()
}

// 3. Prompts: copy, expand, download on all 25
{
  const { ctx, page } = await open(1280, 900)
  for (const r of [...Array.from({ length: 18 }, (_, i) => `mission/${i}`), ...Array.from({ length: 7 }, (_, i) => `express/${i + 1}`)]) {
    await go(page, r); const full = await page.$eval('.prompt pre', e => e.textContent)
    await page.click('text=Copy Prompt'); await page.waitForSelector('text=Prompt copied'); const clip = (await page.evaluate(() => navigator.clipboard.readText())).replace(/\r\n/g, '\n'); ok(clip === full, `${r}: clipboard differs`); ok(full.includes('8. REQUIRED VISUALIZATIONS'), `${r}: no visualization section`)
    const h0 = await page.$eval('.prompt pre', e => e.clientHeight); await page.click('text=Expand Full Prompt'); ok((await page.$eval('.prompt pre', e => e.clientHeight)) > h0, `${r}: expand`)
    const [d] = await Promise.all([page.waitForEvent('download'), page.click('text=Download .txt')]); ok(readFileSync(await d.path(), 'utf8') === full, `${r}: download differs`)
  }
  await ctx.close()
}

// 4. Progress persists and can be reset; clipboard failure is handled; links work
{
  const { ctx, page } = await open(1280, 900)
  await go(page, 'mission/3'); await page.check('.done input'); await page.reload(); await page.waitForSelector('.done input'); ok(await page.isChecked('.done input'), 'progress persists')
  await go(page, 'expedition'); ok((await page.textContent('.prog')).includes('1 of 18'), 'progress count'); page.on('dialog', d => d.accept()); await page.click('text=Reset checkmarks'); ok((await page.textContent('.prog')).includes('0 of 18'), 'progress reset')
  const keys = await page.evaluate(() => Object.keys(localStorage)); ok(keys.length <= 1, 'only progress in localStorage: ' + keys)
  await page.addInitScript(() => { Object.defineProperty(navigator, 'clipboard', { value: { writeText: () => Promise.reject(new Error('x')) } }); document.execCommand = () => false }); await page.reload(); await go(page, 'mission/1'); await page.click('text=Copy Prompt'); await page.waitForSelector('text=Your browser blocked copying'); await page.waitForTimeout(200); ok((await page.evaluate(() => getSelection().toString().length)) > 2000, 'clipboard fallback selects text')
  await go(page, 'nowhere'); ok((await page.textContent('main')).includes('off the map'), 'unknown route'); await go(page, 'mission/99').catch(() => {}); ok((await page.textContent('main')).includes('No such mission'), 'unknown mission')
  await ctx.close()
}
// 5. City, live map, map failure, reduced motion, keyboard
{
  const { ctx, page } = await open(1440, 900); await go(page, ''); const n = await page.$$eval('.bld', a => a.length); ok(n === 13, `city has ${n} business types`)
  for (let i = 0; i < n; i++) { const b = page.locator('.bld').nth(i); const l = (await b.getAttribute('aria-label')).split('.')[0]; await b.focus(); ok((await page.textContent('.city-card strong')) === l, `city ${l}`) }
  await go(page, 'mission/4'); await page.locator('.live').scrollIntoViewIfNeeded(); await page.waitForTimeout(3500); const tiles = await page.$$eval('.leaflet-tile-loaded', a => a.length); ok(tiles > 0, 'live map tiles load'); ok((await page.textContent('.live')).includes('OpenStreetMap'), 'map attribution'); await page.locator('.live').screenshot({ path: `${dir}/live_map.png` }); await ctx.close()
  const b = await open(1280, 900); await b.page.route('**/tile.openstreetmap.org/**', r => r.abort()); await go(b.page, 'mission/4'); await b.page.locator('.live').scrollIntoViewIfNeeded(); await b.page.waitForSelector('.live-bad', { timeout: 8000 }).catch(() => {}); ok(await b.page.$('.live-bad'), 'map failure message'); await b.ctx.close()
  const c = await open(1280, 900, { reducedMotion: 'reduce' }); await go(c.page, 'mission/0'); ok((await c.page.$$('animateMotion')).length === 0, 'reduced motion stops flow'); await c.page.goto('about:blank'); await go(c.page, ''); await c.page.keyboard.press('Tab'); ok((await c.page.evaluate(() => document.activeElement.className)) === 'skip', 'skip link first'); await c.ctx.close()
}
await browser.close(); console.log(`${pass} checks passed, ${fails.length} failed`); process.exit(fails.length ? 1 : 0)
