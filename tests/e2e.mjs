// Usage: node --experimental-strip-types tests/e2e.mjs [baseUrl] [--shots]
// Drives an installed Chrome or Edge with playwright-core. Nothing is downloaded.
import { chromium } from 'playwright-core'
import { mkdirSync } from 'node:fs'

const base = process.argv.find(a => a.startsWith('http')) ?? 'http://localhost:4173/Business-Location-Intelligence-Studio/'
const shots = process.argv.includes('--shots')
const dir = 'tests/screenshots'; mkdirSync(dir, { recursive: true })
const browser = await chromium.launch({ channel: 'chrome', headless: true }).catch(() => chromium.launch({ channel: 'msedge', headless: true }))
let pass = 0; const fails = []
const ok = (c, msg) => { if (c) pass++; else { fails.push(msg); console.log('FAIL', msg) } }
const routes = ['', 'science', 'data', 'finish', ...Array.from({ length: 18 }, (_, i) => `mission/${i}`)]

const WSP = 'C:\\Users\\Test Student\\Place Lab Research'
async function open(w, h, opts = {}, ws = true) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, acceptDownloads: true, permissions: ['clipboard-read', 'clipboard-write'], ...opts })
  if (ws) await ctx.addInitScript(p => { if (!sessionStorage.getItem('ws-set')) { sessionStorage.setItem('ws-set', '1'); localStorage.setItem('placelab-workspace-v1', p) } }, WSP)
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

// 3. Every mission: one structure, one prompt, one copy button, all mathematics reachable
{
  const { ctx, page } = await open(1280, 900); const { MISSIONS } = await import('../src/content/index.ts'); const { MODELS } = await import('../src/content/gallery.ts'); const { buildPrompt, personalize } = await import('../src/lib/prompt.ts')
  for (const m of MISSIONS) {
    const r = 'mission/' + m.n; await go(page, r)
    ok((await page.$$eval('.m-body > section > h2', a => a.map(e => e.textContent).join('|'))) === '1Learn|2Explore|3Investigate with Codex|4Continue', r + ': sections')
    ok((await page.$$('.prompt pre')).length === 1 && (await page.locator('button', { hasText: 'Copy' }).count()) === 1, r + ': one prompt and one copy button')
    ok((await page.$$('.btn.primary')).length === 2, r + ': exactly two primary buttons')
    const full = await page.textContent('.prompt pre'); ok(full === personalize(buildPrompt(m.prompt), WSP, WSP + '\\Business_Location_Intelligence_Project') && full.includes('MY LOCAL WORKSPACE: ' + WSP) && !full.includes('{{') && !full.includes('NOT SET\n'), r + ': prompt text has the folder')
    await page.click('text=Copy Codex Prompt'); await page.waitForSelector('text=Copied! Paste this into your Codex conversation.'); ok((await page.evaluate(() => navigator.clipboard.readText())).replace(/\r\n/g, '\n') === full, r + ': clipboard')
    ok(/REQUIRED VISUALIZATIONS/.test(full) && (m.n === 0 || /EFFICIENCY RULES/.test(full)), r + ': prompt rules')
    const t = await page.textContent('.m-body'); ok(t.includes(m.big) && t.includes(m.research) && t.includes(m.demoTitle), r + ': lesson text')
    ok((await page.textContent('.m-head')).includes(`Chapter ${m.ch} of 4`) && (await page.textContent('.jprog')).includes(`stop ${m.n + 1} of 18`), r + ': progress text')
    await page.click('text=Explore the Mathematics'); await page.waitForTimeout(80)
    ok((await page.$$('.eq')).length === m.eqs.length, r + ': all equations'); ok((await page.$$('.adv .models article')).length === MODELS.filter(x => x.mission === m.n).length, r + ': related models'); ok((await page.$$('.adv .katex')).length > 0, r + ': mathematics section has content'); ok(!(await page.$('.katex-error')), r + ': katex in mathematics')
  }
  ok(/13 Data Sources/.test(await page.textContent('.prompt pre')) && /Business_Location_Intelligence_Report\.docx/.test(await page.textContent('.prompt pre')), 'final report instructions'); await ctx.close()
}

// 4. The journey from start to finish
{
  const { ctx, page, errs } = await open(1366, 768); await go(page, '')
  ok((await page.$$('.btn')).length === 1 && (await page.textContent('.btn')) === 'Start Your Journey', 'home: one action, new student'); ok((await page.$$eval('main a', a => a.length)) === 1, 'home: one link'); ok((await page.$$('.over article')).length === 4, 'home: four chapters')
  const b = await page.locator('.btn').boundingBox(); ok(b.y + b.height < 768, 'home: start button visible without scrolling')
  await page.click('text=Start Your Journey'); await page.waitForSelector('h1 >> text=Meet Your Location'); ok(page.url().endsWith('#/mission/0'), 'starts at Mission 00'); ok(!(await page.$('text=Previous Mission')), 'no Previous on Mission 00')
  for (let n = 0; n < 5; n++) { await page.click('.cont .btn'); await page.waitForFunction(k => location.hash === '#/mission/' + k, n + 1); await page.waitForTimeout(120); ok((await page.evaluate(() => scrollY)) < 5, `scrolls to top on ${n + 1}`) }
  ok((await page.textContent('.jprog')).includes('5 completed'), 'count updates'); await page.reload(); await page.waitForSelector('.jprog'); ok((await page.textContent('.jprog')).includes('5 completed'), 'progress survives reload')
  await page.click('text=Previous Mission'); await page.waitForFunction(() => location.hash === '#/mission/4'); ok(true, 'previous works')
  await go(page, 'mission/12'); await go(page, ''); ok((await page.textContent('.btn')) === 'Continue Your Journey', 'home: returning student'); await page.click('text=Continue Your Journey'); await page.waitForFunction(() => location.hash === '#/mission/5'); ok(true, 'resumes at Mission 05, not at a peeked mission')
  await page.click('text=View Journey Map'); ok((await page.$$('.jmap a')).length === 18 && (await page.$$('.jmap section')).length === 4, 'journey map lists everything'); ok((await page.$$('.jmap i.ok')).length === 5, 'journey map marks progress'); await page.screenshot({ path: dir + '/journey_map.png' }); await page.keyboard.press('Escape'); ok(!(await page.$('.jmap')), 'Escape closes map')
  await page.click('text=View Journey Map'); await page.click('.jmap a >> nth=16'); await page.waitForFunction(() => location.hash === '#/mission/16'); await page.waitForTimeout(100); ok(!(await page.$('.jmap')), 'map closes after choice; future missions open')
  await go(page, 'finish'); ok((await page.textContent('main')).includes('almost there'), 'finish waits for Mission 17')
  await go(page, 'mission/17'); ok(!(await page.$('.cont .btn >> text=Complete')), 'no Complete & Continue on 17'); await page.click('.cont .btn'); await page.waitForSelector('.finish'); const t = await page.textContent('.finish'); ok(t.includes('Add your Business Location Intelligence Report to your Venture Workspace.') && t.includes('6 of 18'), 'partial finish is honest')
  await go(page, 'mission/5'); for (let n = 5; n < 17; n++) { await page.click('.cont .btn'); await page.waitForFunction(k => location.hash === '#/mission/' + k, n + 1) } await page.click('.cont .btn'); await page.waitForSelector('.finish'); ok((await page.textContent('.finish')).includes('all 18 missions'), 'full finish'); await page.waitForTimeout(1500); await page.screenshot({ path: dir + '/finish.png' })
  const keys = await page.evaluate(() => Object.keys(localStorage)); ok(keys.filter(k => !/^placelab-(progress|workspace)-v1$/.test(k)).length === 0, 'only progress and folder stored'); for (const r of ['express', 'express/3', 'expedition']) { await page.goto(base + '#/' + r); await page.waitForFunction(() => location.hash === '#/'); ok(true, 'old address ' + r) }
  ok(!errs.filter(e => !/tile|ERR_/.test(e)).length, 'journey console: ' + errs[0]); await ctx.close()
  // Version 1.0 progress carries over
  const c = await open(1280, 900); await c.page.addInitScript(() => { if (!localStorage.getItem('placelab-progress-v1')) localStorage.setItem('placelab-progress-v1', JSON.stringify({ M00: true, E2: true })) }); await go(c.page, ''); ok((await c.page.textContent('.cta')).includes('5 of 18'), 'old progress migrates'); await c.page.click('.btn'); await c.page.waitForFunction(() => location.hash === '#/mission/1'); ok(true, 'old progress resumes at first gap')
  await c.page.evaluate(() => localStorage.setItem('placelab-progress-v1', '{broken')); await c.page.reload(); await go(c.page, ''); ok((await c.page.textContent('.btn')) === 'Start Your Journey', 'corrupt progress is ignored'); await c.ctx.close()
  const d = await open(1280, 900); await d.page.addInitScript(() => { Object.defineProperty(navigator, 'clipboard', { value: { writeText: () => Promise.reject(new Error('x')) } }); document.execCommand = () => false }); await go(d.page, 'mission/1'); await d.page.click('text=Copy Codex Prompt'); await d.page.waitForSelector('text=Your browser blocked copying'); await d.page.waitForTimeout(200); ok((await d.page.evaluate(() => getSelection().toString().length)) > 2000, 'clipboard fallback')
  await go(d.page, 'nowhere'); ok((await d.page.textContent('main')).includes('off the map'), 'unknown route'); await d.page.goto(base + '#/mission/99'); await d.page.waitForSelector('text=No such mission'); ok(true, 'unknown mission'); await d.ctx.close()
}
// 4b. One-time workspace setup
{
  const { ctx, page, errs } = await open(1366, 768, {}, false); const sent = []
  page.on('request', q => sent.push(q.url() + ' ' + (q.postData() ?? '') + ' ' + JSON.stringify(q.headers())))
  await go(page, 'mission/0'); ok((await page.textContent('.before h2')) === 'Before You Begin — Set Up Your Research Workspace', 'setup title'); ok((await page.$$('input[type=text]')).length === 1, 'one text input'); ok((await page.getAttribute('.ws input', 'placeholder')) === 'Paste your local folder path here', 'placeholder'); ok(/C:\\Users/.test(await page.textContent('.ws-h')) && /\/Users\//.test(await page.textContent('.ws-h')), 'Windows and macOS examples')
  await page.click('text=Copy Codex Prompt'); await page.waitForTimeout(150); ok(await page.evaluate(() => document.activeElement?.matches('.ws input')), 'copy guides to setup when missing'); ok((await page.textContent('.prompt-s')).includes('Save your workspace folder first'), 'says what to do'); ok((await page.textContent('.prompt pre')).includes('MY LOCAL WORKSPACE: NOT SET'), 'prompt shows NOT SET')
  await page.fill('.ws input', 'Documents'); await page.click('text=Save folder'); ok((await page.textContent('.ws-e')).includes('full path'), 'explains a bad path')
  await page.fill('.ws input', '/Users/ana/Business-Location-Intelligence-Studio'); await page.click('text=Save folder'); ok((await page.textContent('.ws-e')).includes('website folder'), 'refuses the website folder')
  await page.fill('.ws input', '"D:\\Zed Folder\\Lab\\"'); await page.keyboard.press('Enter'); await page.waitForSelector('.ws-set'); ok((await page.textContent('.ws-set code')) === 'D:\\Zed Folder\\Lab', 'path cleaned and saved')
  await page.click('text=Copy Codex Prompt'); await page.waitForSelector('text=Copied!'); let clip = await page.evaluate(() => navigator.clipboard.readText()); ok(clip.startsWith('STUDENT RESEARCH EXECUTION ENVIRONMENT') && clip.includes('MY RESEARCH PROJECT: D:\\Zed Folder\\Lab\\Business_Location_Intelligence_Project'), 'Windows path in copied prompt')
  await page.reload(); await page.waitForSelector('.ws-set'); ok(true, 'path retained after reload'); await go(page, 'mission/9'); ok(!(await page.$('input[type=text]')) && (await page.textContent('.ws-set code')) === 'D:\\Zed Folder\\Lab', 'later missions reuse it quietly')
  await page.click('text=Change folder'); await page.fill('.ws input', '/Users/ana/Zed Lab'); await page.click('text=Save folder'); await page.click('text=Copy Codex Prompt'); await page.waitForSelector('text=Copied!'); clip = await page.evaluate(() => navigator.clipboard.readText()); ok(clip.includes('MY RESEARCH PROJECT: /Users/ana/Zed Lab/Business_Location_Intelligence_Project') && !clip.includes('Zed Folder'), 'macOS path after change')
  for (let k = 0; k < 18; k++) { await page.goto(base + '#/mission/' + k); await page.waitForFunction(x => document.title.includes('Mission ' + String(x).padStart(2, '0')), k); const t = await page.textContent('.prompt pre'); ok(t.startsWith('STUDENT RESEARCH EXECUTION ENVIRONMENT\nMY LOCAL WORKSPACE: /Users/ana/Zed Lab\n') && !t.includes('{{'), 'path in mission ' + k) }
  ok(!sent.some(x => /zed/i.test(decodeURIComponent(x.replace(/%(?![0-9a-f]{2})/gi, '%25')))), 'path never sent in a request'); ok(!page.url().includes('Zed'), 'path not in address')
  page.on('dialog', d => d.accept()); await page.click('text=View Journey Map'); await page.click('text=Clear my progress and folder'); await go(page, 'mission/3'); ok(await page.$('.ws-first input'), 'missing folder is asked for inside a later mission'); ok((await page.$$('.btn.primary')).length === 2, 'setup adds no primary button')
  await page.click('text=Copy Codex Prompt'); ok(await page.evaluate(() => document.activeElement?.matches('.ws input')), 'later mission guides to its own input'); ok(!errs.filter(e => !/tile|ERR_/.test(e)).length, 'setup console ' + errs[0]); await ctx.close()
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
