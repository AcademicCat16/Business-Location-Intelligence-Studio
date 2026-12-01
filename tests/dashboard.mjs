// Opens the student dashboard page from disk, offline, with invented data. Usage: npm run test:dashboard
import { chromium } from 'playwright-core'
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { MISSIONS } from '../src/content/index.ts'
import { VIEWER } from '../src/content/dashboardKit.ts'
let n = 0, bad = 0; const ok = (c, m) => { n++; if (!c) { bad++; console.log('FAIL', m) } }
const R = mkdtempSync(join(tmpdir(), 'place lab ')); for (const d of ['dashboard', 'visualizations']) mkdirSync(join(R, d))
const write = d => writeFileSync(join(R, 'dashboard/dashboard_data.js'), 'window.PLACE_LAB_DATA = ' + JSON.stringify(d) + ';')
writeFileSync(join(R, 'dashboard/index.html'), VIEWER); for (const k of ['a', 'b']) writeFileSync(join(R, `visualizations/M00_${k}.html`), `<p>visual ${k}</p>`)
const D = { venture: { name: 'Sample Venture', one_liner: 'One line', profile: [{ name: 'Price', value: '$28', label: '[ASSUMPTION]', origin: 'prior-estimate' }] }, current_mission: 'M00', strategy: { text: 'STR1', label: 'DECISION' }, geographic_scope: 'Three states', missions: [{ id: 'M00', status: 'complete', date: '2026-01-01', takeaway: 'Takeaway', findings: [{ text: '<img src=x onerror=window.hit=1>', label: 'REPORTED', origin: 'prior-research' }], pages: [{ title: 'bad', href: 'javascript:alert(1)' }, { title: 'up', href: '../x' }], visuals: ['a', 'b'].map(k => ({ id: 'M00_' + k, title: 'Visual ' + k, html: `visualizations/M00_${k}.html`, png: `visualizations/M00_${k}.png`, caption: 'Caption', label: 'REPORTED' })) }], sources: [{ source_id: 'SRC001', name: 'Workspace' }], assumptions: [{ assumption_id: 'A1', quantity: 'price' }], missing: ['region'], discrepancies: [{ text: 'Sample size', versions: [{ value: '64', location: 'p1' }, { value: '25', location: 'p2' }] }] }
write(D)
const b = await chromium.launch({ channel: 'chrome' }).catch(() => chromium.launch({ channel: 'msedge' })); const url = pathToFileURL(join(R, 'dashboard/index.html')).href
for (const w of [1366, 390]) {
  const c = await b.newContext({ viewport: { width: w, height: 850 }, offline: true }); const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('request', r => { if (!/^(file|data|about):/.test(r.url())) errs.push('network ' + r.url()) })
  await p.goto(url); await p.waitForSelector('main h2'); ok((await p.textContent('h1')) === 'Sample Venture', 'venture name'); ok((await p.textContent('header')).includes('1 of 18 missions complete'), 'progress'); ok(!(await p.textContent('body')).includes('[ASSUMPTION]'), 'labels are cleaned')
  ok((await p.$$('nav button[data-h^=M]')).length === 18, '18 missions'); for (const m of MISSIONS) ok((await p.textContent(`nav button[data-h=M${String(m.n).padStart(2, '0')}]`)).includes(m.title), 'title ' + m.n)
  ok((await p.frameLocator('iframe').locator('p').textContent()) === 'visual a', 'visual shows'); await p.click('[data-v="1"]'); ok((await p.frameLocator('iframe').locator('p').textContent()) === 'visual b', 'visual switches')
  ok((await p.$$('main a')).length === 1, 'unsafe links are dropped'); ok(!(await p.evaluate(() => window.hit)), 'content is escaped')
  for (let i = 1; i < 18; i++) { await p.evaluate(h => { location.hash = h }, 'M' + String(i).padStart(2, '0')); await p.waitForTimeout(25); ok((await p.textContent('main')).includes('Not yet completed'), 'future mission ' + i) }
  await p.evaluate(() => { location.hash = 'home' }); await p.waitForTimeout(40); const t = await p.textContent('main'); ok(/region/.test(t) && /64/.test(t) && /25/.test(t) && /prior-estimate/.test(t), 'profile, missing, discrepancies'); await p.evaluate(() => { location.hash = 'data' }); await p.waitForTimeout(40); ok(/SRC001/.test(await p.textContent('main')) && /A1/.test(await p.textContent('main')), 'sources and assumptions')
  ok((await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 1, 'no overflow ' + w); ok(!errs.length, 'errors ' + errs[0]); await c.close()
}
const p = await b.newPage(); writeFileSync(join(R, 'dashboard/dashboard_data.js'), 'oops('); await p.goto(url); ok((await p.textContent('body')).includes('missing or has an error'), 'broken data is explained')
write({}); await p.goto(url); await p.waitForSelector('main'); ok((await p.textContent('header')).includes('0 of 18'), 'empty data')
await b.close(); rmSync(R, { recursive: true, force: true }); console.log(`${n} dashboard checks, ${bad} failures`); process.exit(bad ? 1 : 0)
