import { MISSIONS, EXPRESS } from '../src/content/index.ts'
import { buildPrompt } from '../src/lib/prompt.ts'
const all = [...MISSIONS.map(m => m.prompt), ...EXPRESS.map(e => e.prompt)]
let bad = 0
const fail = (id: string, msg: string) => { bad++; console.error(`FAIL ${id}: ${msg}`) }
if (MISSIONS.length !== 18) fail('site', `expected 18 missions, found ${MISSIONS.length}`)
MISSIONS.forEach((m, i) => { if (m.n !== i) fail(m.prompt.id, 'out of order') })
if (EXPRESS.length !== 7) fail('site', 'expected 7 checkpoints')
const covered = new Set(EXPRESS.flatMap(e => e.covers))
for (let i = 0; i < 18; i++) if (!covered.has(i)) fail('express', `mission ${i} not covered`)
const heads = ['1. MISSION OBJECTIVE', '2. REQUIRED PRIOR FILES', '3. RESEARCH TASKS', '4. SUGGESTED DATA SOURCES', '5. HOW TO ACQUIRE THE DATA', '6. DATA QUALITY SAFEGUARDS', '7. REQUIRED MATHEMATICAL ANALYSIS', '8. REQUIRED VISUALIZATIONS', '9. OUTPUT FILES', '10. PROJECT STATE UPDATE', '11. WHAT TO TELL ME', '12. IF SOMETHING IS UNAVAILABLE']
const must = ['VENTURE_PROFILE.json', 'PROJECT_STATE.md', 'MISSION_LOG.csv', 'DATA_SOURCE_REGISTER.csv', 'ASSUMPTION', 'SIMULATED', 'Never invent', 'paid service', 'Do not publish', '.png', '.html', 'dashboard']
// Every file a prompt reads should be produced by an earlier prompt in the same pathway.
const fileRe = /(?:\d\d_[A-Za-z_]+|data)\/[A-Za-z0-9_]+\.(?:csv|geojson|json|md|py)/g
function chain(specs: typeof all, label: string) {
  const made = new Set<string>()
  for (const s of specs) {
    const text = buildPrompt(s)
    for (const h of heads) if (!text.includes('\n' + h)) fail(s.id, `missing section ${h}`)
    let pos = -1
    for (const h of heads) { const p = text.indexOf('\n' + h); if (p < pos) fail(s.id, `section order ${h}`); pos = p }
    for (const m of must) if (!text.includes(m)) fail(s.id, `missing phrase ${m}`)
    if (!s.visuals.length) fail(s.id, 'no visualization')
    if (s.visuals.length < 2) fail(s.id, 'fewer than two visualizations')
    if (!s.outputs.some(o => o.includes('visualizations/'))) fail(s.id, 'no visualization output')
    if (/undefined|TODO|\[object/.test(text)) fail(s.id, 'placeholder text')
    if (!text.includes('parse_math')) fail(s.id, 'dollar sign rule')
    if (s.setup && !['m:oMath', 'embedded images', 'inside a Git repository'].every(x => text.includes(x))) fail(s.id, 'setup safeguards')
    if (s.report && !['Executive Summary', '13 Data Sources', 'genuine Word file', 'page numbers'].every(x => text.includes(x))) fail(s.id, 'report specification')
    for (const r of s.reads) for (const f of r.match(fileRe) ?? []) if (!made.has(f) && !/ if present| or data\//.test(r)) fail(s.id, `${label}: reads ${f} that no earlier prompt writes`)
    for (const o of s.outputs) {
      for (const f of o.match(fileRe) ?? []) made.add(f)
      const dir = o.match(/^(\d\d_[A-Za-z_]+|data)\//)?.[1]
      if (dir) for (const f of o.match(/[A-Za-z0-9_]+\.(?:csv|geojson|json|md|py)/g) ?? []) made.add(`${dir}/${f}`)
    }
  }
}
chain(MISSIONS.map(m => m.prompt), 'expedition')
chain(EXPRESS.map(e => e.prompt), 'express')
const words = all.map(s => buildPrompt(s).split(/\s+/).length)
console.log(`${all.length} prompts checked, ${Math.min(...words)} to ${Math.max(...words)} words, ${bad} problems`)
process.exit(bad ? 1 : 0)
