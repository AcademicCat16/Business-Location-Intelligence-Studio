import { chromium } from 'playwright-core'
const base = process.argv[2] ?? 'http://localhost:4173/Business-Location-Intelligence-Studio/'
const b = await chromium.launch({ channel: 'chrome' }); const p = await (await b.newContext({ viewport: { width: 1280, height: 2400 } })).newPage()
for (let i = 0; i < 18; i++) { await p.goto(base + '#/mission/' + i); await p.waitForSelector('.demo-c .ev'); if (i === 5) { await p.click('text=3D heights') } await p.waitForTimeout(700); await p.locator('.demo-c').screenshot({ path: `tests/screenshots/demo_${i}.png` }) }
await b.close()
