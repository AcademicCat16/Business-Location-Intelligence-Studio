import { useEffect, useMemo, useRef, useState } from 'react'
import { scaleLinear } from 'd3-scale'
import { forceCollide, forceLink, forceManyBody, forceSimulation, forceX, forceY } from 'd3-force'
import { hexbin as d3hex } from 'd3-hexbin'
import { line } from 'd3-shape'
import { C, GREENS, INK, MUTED, SEQ, AxisX, AxisY, ChartTitle, Check, Frame, HBars, Legend, Note, Orbit, Pick, Seg, Slider, Stat, Two, kfmt, mk, money, pct, project, shade, tip, useOrbit } from '../components/kit'
import { ASPECT, BB, fit, pathOf, SRC, TRACTS, type Area } from '../lib/geo'
import { decay, dist, hhi, rng, sum } from '../lib/models'
import { Ramp } from './ch1'

/* ---------------- 05 demographic map ---------------- */
const MEAS: Record<string, { l: string; get: (a: Area) => number | null; f: (n: number) => string; cols: string[]; u: string }> = {
  dens: { l: 'Population density', get: a => a.dens, f: v => Math.round(v).toLocaleString(), cols: SEQ, u: 'people per km²' },
  young: { l: 'Share aged 18 to 34', get: a => (a.a18_24 + a.a25_34) / a.pop, f: v => pct(v), cols: GREENS, u: 'share of residents' },
  inc: { l: 'Median household income', get: a => a.inc, f: v => (v >= 250000 ? '$250,000+' : money(v)), cols: ['#efe9fa', '#dbcdf3', '#c2acea', '#a688dc', '#8b6bd0', '#6c4fb0', '#4e3789'], u: 'dollars' },
  nocar: { l: 'Households with no vehicle', get: a => (a.hh ? a.noveh / a.hh : null), f: v => pct(v), cols: ['#fdeee0', '#f9d3b5', '#f2b285', '#e69059', '#d96a3a', '#b34f25', '#8a3a19'], u: 'share of households' },
}
export function Demog() {
  const [m, setM] = useState('dens'); const [mode, setMode] = useState<'map' | '3d' | 'hex'>('map'); const o = useOrbit(-0.35, 0.85); const [hs, setHs] = useState(1)
  const M = MEAS[m]; const data = useMemo(() => TRACTS.map(f => ({ f, v: M.get(f.p) })), [m])
  const sorted = useMemo(() => data.map(d => d.v).filter((v): v is number => v !== null).sort((a, b) => a - b), [m])
  const breaks = useMemo(() => M.cols.slice(1).map((_, i) => sorted[Math.floor(((i + 1) / M.cols.length) * sorted.length)]), [sorted])
  const col = (v: number | null) => (v === null ? '#e3dfd5' : M.cols[breaks.filter(b => v >= b).length]); const max = sorted[sorted.length - 1]
  const txt = (a: Area, v: number | null) => <><b>Tract {a.name}</b><br />{M.l}: {v === null ? 'no data' : M.f(v)}{m === 'inc' && a.incMoe ? ` ± ${money(a.incMoe)}` : ''}<br />Population {a.pop.toLocaleString()} ± {a.popMoe.toLocaleString()}</>
  return <div>
    <div className="row"><Pick label="Measure" value={m} options={Object.entries(MEAS).map(([v, x]) => ({ v, l: x.l }))} onChange={setM} /><Seg label="View" value={mode} onChange={setMode} options={[{ v: 'map', l: 'Choropleth' }, { v: '3d', l: '3D heights' }, { v: 'hex', l: 'Hexagons' }]} /></div>
    <ChartTitle sub={mode === '3d' ? `Height and color show ${M.u}. Tallest prism: ${M.f(max)}. Drag, or use the sliders, to turn the map.` : mode === 'hex' ? 'Tract values reallocated to hexagons by tract center, weighted by population. Useful for pattern, not precise boundaries.' : 'Seven quantile classes: each color holds about the same number of tracts.'}>How does {M.l.toLowerCase()} vary across {TRACTS.length} Census tracts?</ChartTitle>
    {mode === 'map' && <Frame h={w => Math.min(560, w / ASPECT)} label={`Choropleth of ${M.l}`}>{(w, h) => { const P = fit(w, h); return data.map(({ f, v }) => <path key={f.p.id} d={pathOf(f, P)} fill={col(v)} stroke="#fffdf7" strokeWidth={0.7} {...tip(txt(f.p, v))} tabIndex={-1} />) }}</Frame>}
    {mode === 'hex' && <Frame h={w => Math.min(560, w / ASPECT)} label={`Hexagon map of ${M.l}`}>{(w, h) => { const P = fit(w, h); const hb = d3hex<any>().x((d: any) => d.x).y((d: any) => d.y).radius(Math.max(11, w / 42)); const bins = hb(data.filter(d => d.v !== null).map(d => { const [x, y] = P(d.f.c); return { x, y, v: d.v, p: d.f.p.pop } }) as any); const out = TRACTS.map(f => pathOf(f, P)).join(''); return <><path d={out} fill="#f3ecda" />{bins.map((b: any, i) => { const pop = sum(b.map((d: any) => d.p)), vs = b.map((d: any) => d.v).sort((x: number, y: number) => x - y), v = m === "inc" ? vs[Math.floor(vs.length / 2)] : sum(b.map((d: any) => d.v * d.p)) / pop; return <path key={i} d={`M${b.x},${b.y}${hb.hexagon(hb.radius() - 1)}`} fill={col(v)} {...tip(<><b>{M.f(v)}</b><br />{b.length} tract{b.length > 1 ? 's' : ''}, {pop.toLocaleString()} people<br />{m === 'inc' ? 'Middle value of the tract medians (medians are never averaged)' : 'Population-weighted average'}</>)} tabIndex={-1} /> })}</> }}</Frame>}
    {mode === '3d' && <><div {...o.handlers} role="group" aria-label="3D prism map. Drag or use arrow keys to rotate.">
      <Frame h={w => Math.min(620, Math.max(360, w * 0.7))} label={`3D prism map of ${M.l}`}>{(w, h) => {
        const W = BB.x1 - BB.x0, H = BB.y1 - BB.y0, sc = 1 / Math.max(W, H); const P = project(o.view, w / 2, h * 0.52, Math.min(w, h) * 0.95)
        const pr = ([x, y]: number[], z: number) => P((x - (BB.x0 + BB.x1) / 2) * sc, (y - (BB.y0 + BB.y1) / 2) * sc, z)
        const items = data.map(({ f, v }) => ({ f, v, d: pr(f.c, 0).d, z: v === null ? 0 : (v / max) * 0.34 * hs })).sort((a, b) => a.d - b.d)
        return items.map(({ f, v, z }) => {
          const c = col(v); const walls: React.ReactNode[] = []
          const rings = f.rings.map(r => r.filter((_, i) => r.length < 30 || i % 2 === 0))
          rings.forEach((r, ri) => { const g = r.map(q => pr(q, 0)), t = r.map(q => pr(q, z)); for (let i = 0; i < r.length; i++) { const k = (i + 1) % r.length; const a = g[i], b = g[k]; if (z * P(0, 0, 0).x === 0 || Math.abs(t[i].y - a.y) < 1) continue; walls.push(<polygon key={`${ri}-${i}`} points={`${a.x.toFixed(1)},${a.y.toFixed(1)} ${b.x.toFixed(1)},${b.y.toFixed(1)} ${t[k].x.toFixed(1)},${t[k].y.toFixed(1)} ${t[i].x.toFixed(1)},${t[i].y.toFixed(1)}`} fill={shade(c, b.x > a.x ? 0.8 : 0.9)} />) } })
          const top = rings.map(r => 'M' + r.map(q => { const t = pr(q, z); return `${t.x.toFixed(1)},${t.y.toFixed(1)}` }).join('L') + 'Z').join('')
          return <g key={f.p.id} {...tip(txt(f.p, v))} tabIndex={-1}>{walls}<path d={top} fill={c} stroke="#fffdf7" strokeWidth={0.6} /></g>
        }) }}</Frame></div><Orbit o={o} /><Slider label="Height scale" value={hs} min={0.2} max={2} step={0.1} fmt={v => `${v.toFixed(1)}×`} onChange={setHs} /></>}
    <Ramp cols={M.cols} lo={M.f(sorted[0])} hi={M.f(max)} title={`${M.l} (${M.u})`} />
    <Note k="observed">{SRC} Tract estimates have margins of error. Hover to see them.</Note>
  </div>
}

/* ---------------- 06 competitor network ---------------- */
type N = { id: string; role: string; x: number; y: number; fx?: number | null; fy?: number | null }
const ROLES: Record<string, { c: string; l: string }> = { you: { c: '#b88a10', l: 'Your venture' }, direct: { c: '#d96a3a', l: 'Direct competitor' }, indirect: { c: '#8b6bd0', l: 'Indirect competitor' }, comp: { c: '#2a9d7c', l: 'Complement' }, anchor: { c: '#3b82c4', l: 'Anchor' } }
const NET: [string, string][] = [['Your venture', 'you'], ['Smoothie rival', 'direct'], ['Juice chain', 'direct'], ['Salad bar', 'indirect'], ['Coffee shop', 'indirect'], ['Grocery deli', 'indirect'], ['Yoga studio', 'comp'], ['Climbing gym', 'comp'], ['Bookshop', 'comp'], ['University', 'anchor'], ['Train station', 'anchor'], ['Hospital', 'anchor']]
const LINKS: [number, number, string][] = [[0, 1, 'competes'], [0, 2, 'competes'], [0, 3, 'substitutes'], [0, 4, 'substitutes'], [0, 5, 'substitutes'], [0, 6, 'sends customers'], [0, 7, 'sends customers'], [0, 8, 'shares customers'], [0, 9, 'draws people'], [0, 10, 'draws people'], [4, 8, 'shares customers'], [1, 2, 'competes'], [9, 4, 'draws people'], [10, 4, 'draws people'], [11, 5, 'draws people'], [11, 0, 'draws people'], [9, 7, 'draws people'], [3, 5, 'substitutes']]
export function Competitors() {
  const [hide, setHide] = useState<Set<string>>(new Set()); const [sel, setSel] = useState<string | null>(null); const [sh, setSh] = useState([30, 25, 20, 15, 10]); const [, tick] = useState(0)
  const nodes = useRef<N[]>(NET.map(([id, role], i) => ({ id, role, x: Math.cos(i) * 100, y: Math.sin(i) * 80 }))); const sim = useRef<any>(null); const drag = useRef<N | null>(null); const svg = useRef<SVGGElement>(null)
  useEffect(() => {
    const s = forceSimulation(nodes.current as any).force('l', forceLink(LINKS.map(([a, b]) => ({ source: a, target: b })) as any).distance(120).strength(0.3)).force('c', forceManyBody().strength(-900)).force('x', forceX(0).strength(0.05)).force('y', forceY(0).strength(0.16)).force('k', forceCollide(38)).stop()
    s.tick(220); sim.current = s; s.on('tick', () => tick(n => n + 1)); tick(1); return () => { s.stop() }
  }, [])
  const vis = (i: number) => !hide.has(nodes.current[i].role); const H = hhi(sh), S = sum(sh)
  return <div>
    <div className="toggles" role="group" aria-label="Roles">{Object.entries(ROLES).filter(([k]) => k !== 'you').map(([k, r]) => <button key={k} type="button" aria-pressed={!hide.has(k)} onClick={() => setHide(s => { const n = new Set(s); n.has(k) ? n.delete(k) : n.add(k); return n })}><i style={{ background: r.c }} />{r.l}</button>)}</div>
    <ChartTitle sub="Drag a node to rearrange. Select one to see how it relates to the rest.">Who takes customers, and who brings them?</ChartTitle>
    <Frame h={w => (w < 520 ? 470 : 440)} label="Business ecosystem network">{(w, h) => { const kx = Math.min(1.15, w / 670), ky = Math.min(1.15, h / 440), ks = Math.max(0.72, Math.min(1, kx)); return <g ref={svg} transform={`translate(${w / 2},${h / 2})`} style={{ touchAction: 'none' }}
      onPointerMove={(e: any) => { if (!drag.current) return; const b = e.currentTarget.ownerSVGElement.getBoundingClientRect(); drag.current.fx = (e.clientX - b.x - w / 2) / kx; drag.current.fy = (e.clientY - b.y - h / 2) / ky; sim.current?.alphaTarget(0.15).restart() }}
      onPointerUp={() => { if (drag.current) { drag.current.fx = null; drag.current.fy = null; drag.current = null; sim.current?.alphaTarget(0) } }}>
      <rect x={-w} y={-h} width={2 * w} height={2 * h} fill="transparent" />
      {LINKS.map(([a, b, t], i) => vis(a) && vis(b) && <g key={i} {...tip(`${NET[a][0]} and ${NET[b][0]}: ${t}`)} tabIndex={-1}><line x1={nodes.current[a].x * kx} y1={nodes.current[a].y * ky} x2={nodes.current[b].x * kx} y2={nodes.current[b].y * ky} stroke={t.startsWith('comp') ? C[1] : t.startsWith('sub') ? C[3] : '#8fb8ac'} strokeWidth={sel && (NET[a][0] === sel || NET[b][0] === sel) ? 4 : 2} strokeOpacity={sel && NET[a][0] !== sel && NET[b][0] !== sel ? 0.15 : 0.65} strokeDasharray={t.startsWith('sub') ? '5 5' : undefined} /></g>)}
      {nodes.current.map((n, i) => vis(i) && <g key={n.id} transform={`translate(${n.x * kx},${n.y * ky}) scale(${ks})`} style={{ cursor: 'grab' }} role="button" tabIndex={0} aria-label={`${n.id}, ${ROLES[n.role].l}`} onPointerDown={e => { drag.current = n; setSel(n.id); (e.target as Element).releasePointerCapture?.(e.pointerId) }} onFocus={() => setSel(n.id)}>
        {n.role === 'anchor' ? <rect x={-17} y={-17} width={34} height={34} rx={7} fill={ROLES[n.role].c} stroke="#fffdf7" strokeWidth={3} /> : n.role === 'indirect' ? <path d="M0,-20L20,0L0,20L-20,0Z" fill={ROLES[n.role].c} stroke="#fffdf7" strokeWidth={3} /> : n.role === 'comp' ? <path d="M0,-20L19,15H-19Z" fill={ROLES[n.role].c} stroke="#fffdf7" strokeWidth={3} /> : <circle r={n.role === 'you' ? 25 : 18} fill={ROLES[n.role].c} stroke="#fffdf7" strokeWidth={3} />}
        <text className="node halo" y={37} textAnchor="middle" style={{ fontSize: ks < 0.9 ? 14.5 : 12.5 }}>{n.id}</text></g>)}</g> }}</Frame>
    {sel && <p className="take" aria-live="polite"><b>{sel}</b>: {LINKS.filter(([a, b]) => NET[a][0] === sel || NET[b][0] === sel).map(([a, b, t]) => `${t} (${NET[a][0] === sel ? NET[b][0] : NET[a][0]})`).join(', ')}.</p>}
    <Two controls={<>{sh.map((s, i) => <Slider key={i} label={`Firm ${'ABCDE'[i]}`} value={s} min={0} max={100} fmt={() => pct(S ? s / S : 0)} onChange={v => setSh(sh.map((x, k) => (k === i ? v : x)))} />)}</>}>
      <ChartTitle sub="Shares are rescaled to sum to 100%">How concentrated is this hypothetical market?</ChartTitle>
      <div className="stats"><Stat label="HHI" value={Math.round(H).toLocaleString()} note="0 to 10,000 points" /><Stat label="Equivalent equal-sized firms" value={H ? (10000 / H).toFixed(1) : '0'} /></div>
      <HBars label="Squared shares" data={sh.map((s, i) => ({ l: `Firm ${'ABCDE'[i]}`, v: S ? (100 * s / S) ** 2 : 0, t: `share ${pct(S ? s / S : 0, 1)}, squared ${Math.round((100 * s / S) ** 2)}` }))} fmt={v => Math.round(v).toLocaleString()} labelW={70} rowH={32} />
      <p className="take">The biggest firm dominates because shares are squared. Counting stores cannot produce this number, since a count tells you nothing about sales.</p>
    </Two>
    <Note k="simulated">Invented businesses, links, and shares.</Note>
  </div>
}

/* ---------------- 07 opportunity ---------------- */
const OPP = (() => { const r = rng(41); return Array.from({ length: 42 }, (_, i) => { const x = i % 7, y = Math.floor(i / 7); const t = Math.round(250 + 1500 * Math.exp(-((x - 2) ** 2 + (y - 2) ** 2) / 5) + 900 * Math.exp(-((x - 5.500) ** 2 + (y - 4) ** 2) / 2.500) + 260 * r()); const c = Math.round(7 * Math.exp(-((x - 2.500) ** 2 + (y - 1.500) ** 2) / 2.200) + 1.600 * r()); return { id: `${'ABCDEFG'[x]}${y + 1}`, x, y, t, c } }) })()
export function Opportunity() {
  const [tT, setT] = useState(900); const [tC, setC] = useState(2); const [f, setF] = useState('oi'); const [sel, setSel] = useState('F5')
  const nb = (a: typeof OPP[0]) => OPP.filter(b => b.id !== a.id && Math.abs(a.x - b.x) <= 1 && Math.abs(a.y - b.y) <= 1)
  const score = (a: typeof OPP[0]) => f === 'oi' ? a.t / (1 + a.c) : f === 'band' ? a.t / (1 + a.c + 0.5 * sum(nb(a).map(b => b.c))) : OPP.filter(b => b.t < a.t).length - OPP.filter(b => b.c < a.c).length
  const rank = [...OPP].sort((a, b) => score(b) - score(a)); const ss = OPP.map(score), lo = Math.min(...ss), hi = Math.max(...ss); const s = OPP.find(o => o.id === sel)!
  const quad = (a: typeof OPP[0]) => a.t >= tT ? (a.c <= tC ? 'Investigate first' : 'Proven but crowded') : a.c <= tC ? 'Quiet: why?' : 'Avoid for now'
  const qc: Record<string, string> = { 'Investigate first': C[2], 'Proven but crowded': C[0], 'Quiet: why?': '#b9b19c', 'Avoid for now': C[1] }
  return <div>
    <div className="row"><Seg label="Opportunity formula" value={f} onChange={setF} options={[{ v: 'oi', l: 'T / (1 + C)' }, { v: 'band', l: 'Count nearby rivals' }, { v: 'rank', l: 'Rank difference' }]} /><Slider label="Demand line" value={tT} min={300} max={1800} step={50} onChange={setT} /><Slider label="Competition line" value={tC} min={0} max={7} onChange={setC} /></div>
    <div className="grid2">
      <div><ChartTitle sub="Darker = higher score under the chosen formula. Select a cell.">Where should we look more closely?</ChartTitle>
        <Frame h={w => Math.min(380, w * 0.86)} label="Opportunity heatmap">{(w, h) => { const z = Math.min(w / 7, h / 6); return OPP.map(a => { const v = (score(a) - lo) / (hi - lo); return <g key={a.id} role="button" aria-label={`Cell ${a.id}`} {...tip(<><b>{a.id}</b> {quad(a)}<br />Target {a.t}, rivals {a.c}<br />Score {score(a).toFixed(0)}, rank {rank.indexOf(a) + 1}</>)} onClick={() => setSel(a.id)} onKeyDown={e => e.key === 'Enter' && setSel(a.id)}><rect x={a.x * z + 1} y={a.y * z + 1} width={z - 2} height={z - 2} rx={8} fill={GREENS[Math.min(6, Math.floor(v * 7))]} stroke={a.id === sel ? INK : 'none'} strokeWidth={2.5} /><text className="town" x={a.x * z + z / 2} y={a.y * z + z / 2 + 4} textAnchor="middle" style={{ fill: v > 0.5 ? '#fff' : INK, stroke: 'none' }}>{a.id}</text></g> }) }}</Frame></div>
      <div><ChartTitle sub="Each dot is a cell. The lines are your thresholds.">Demand and competition quadrant</ChartTitle>
        <Frame h={360} label="Demand versus competition">{(w, h) => { const x = scaleLinear([-0.4, 8.4], [48, w - 12]), y = scaleLinear([200, 2100], [h - 46, 22]); return <><AxisX x={x} y={h - 46} ticks={[0, 2, 4, 6, 8]} w0={48} w1={w - 12} label="Competitors listed in the cell" /><AxisY y={y} x={48} x1={w - 12} ticks={[500, 1000, 1500, 2000]} label="Target customers" />
          <rect x={x(-0.4)} y={y(2100)} width={x(tC + 0.5) - x(-0.4)} height={y(tT) - y(2100)} fill="#c5e8d7" opacity={0.45} /><line x1={x(tC + 0.5)} x2={x(tC + 0.5)} y1={22} y2={h - 46} stroke={INK} /><line x1={48} x2={w - 12} y1={y(tT)} y2={y(tT)} stroke={INK} />
          {OPP.map((a, i) => <g key={a.id} {...tip(<><b>{a.id}</b><br />{quad(a)}</>)} onClick={() => setSel(a.id)}><circle className="anim" cx={x(a.c + ((i % 5) - 2) * 0.07)} cy={y(a.t)} r={a.id === sel ? 9 : 6} fill={qc[quad(a)]} stroke={a.id === sel ? INK : '#fffdf7'} strokeWidth={2} /></g>)}<text className="axl" x={x(-0.3)} y={36}>Investigate first</text><text className="axl" x={w - 16} y={36} textAnchor="end">Proven but crowded</text></> }}</Frame></div>
    </div>
    <p className="take"><b>{s.id}: {quad(s)}.</b> Rank {rank.indexOf(s) + 1} of 42 with this formula. {s.c === 0 ? 'No listed rivals could mean a gap, weak demand, zoning limits, or an incomplete directory.' : 'Now switch formulas. If the rank jumps, the “opportunity” depends on your method.'}</p>
    <div className="chips"><strong>Top five now:</strong>{rank.slice(0, 5).map(a => <span key={a.id}>{a.id}</span>)}</div>
    <Note k="simulated">Invented 42-cell city. The index is a screening heuristic and does not measure unmet demand.</Note>
  </div>
}

/* ---------------- 08 trade area ---------------- */
const GX = 25, GY = 15
export function TradeArea() {
  const [shop, setShop] = useState({ x: 8, y: 7 }); const [mode, setMode] = useState<'walk' | 'bike' | 'drive'>('walk'); const [mins, setMins] = useState(10); const [bridge, setBridge] = useState(1); const [circle, setCircle] = useState(true); const [half, setHalf] = useState(6)
  const speed = { walk: 0.08, bike: 0.25, drive: 0.5 }[mode] // km per minute
  const cell = 0.12 // km between nodes
  const bridges = [[], [7], [2, 7, 12]][bridge]; const RIVER = 13
  const T = useMemo(() => {
    const t = Array.from({ length: GX * GY }, () => Infinity); const id = (x: number, y: number) => y * GX + x; t[id(shop.x, shop.y)] = 0
    const q = [id(shop.x, shop.y)], done = new Set<number>()
    while (q.length) {
      q.sort((a, b) => t[a] - t[b]); const u = q.shift()!; if (done.has(u)) continue; done.add(u); const ux = u % GX, uy = Math.floor(u / GX)
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const vx = ux + dx, vy = uy + dy; if (vx < 0 || vy < 0 || vx >= GX || vy >= GY) continue
        if (dx !== 0 && ((ux === RIVER - 1 && vx === RIVER) || (ux === RIVER && vx === RIVER - 1)) && !bridges.includes(uy)) continue
        const main = (dy === 0 && uy === 7) || (dx === 0 && ux === 6); const c = cell / (speed * (mode === 'drive' ? (main ? 1.2 : 0.7) : 1)) + (mode === 'drive' ? 0.12 : 0)
        const v = id(vx, vy); if (t[u] + c < t[v]) { t[v] = t[u] + c; q.push(v) }
      }
    } return t
  }, [shop, mode, bridge])
  const pop = useMemo(() => { const r = rng(5); return Array.from({ length: GX * GY }, (_, i) => { const x = i % GX, y = Math.floor(i / GX); return Math.round(12 + 60 * Math.exp(-((x - 19) ** 2 + (y - 6) ** 2) / 14) + 34 * Math.exp(-((x - 5) ** 2 + (y - 8) ** 2) / 20) + 8 * r()) }) }, [])
  const inT = (i: number, m: number) => T[i] <= m; const R = mins * speed; const inR = (i: number) => dist({ x: i % GX, y: Math.floor(i / GX) }, shop) * cell <= R
  const net = sum(pop.filter((_, i) => inT(i, mins))), rad = sum(pop.filter((_, i) => inR(i))); const lam = Math.LN2 / half; const wexp = sum(pop.map((p, i) => (isFinite(T[i]) ? p * decay(T[i], lam) : 0)))
  const bands = [mins / 3, (2 * mins) / 3, mins]; const bc = ['#379574', '#7cc3a5', '#c0e4d2']
  return <div>
    <div className="row"><Seg label="Travel mode" value={mode} onChange={setMode} options={[{ v: 'walk', l: 'Walk' }, { v: 'bike', l: 'Bike' }, { v: 'drive', l: 'Drive' }]} /><Seg label="Bridges" value={bridge} onChange={setBridge} options={[{ v: 0, l: 'None' }, { v: 1, l: 'One' }, { v: 2, l: 'Three' }]} /><Slider label="Outer time band" value={mins} min={3} max={15} fmt={v => `${v} min`} onChange={setMins} /><Check label="Show straight-line radius" value={circle} onChange={setCircle} /></div>
    <ChartTitle sub="Click any corner to move the shop. Green dots can reach it in time along the streets.">A radius claims {rad.toLocaleString()} people. The street network reaches {net.toLocaleString()}.</ChartTitle>
    <Frame h={w => Math.min(440, w * 0.6)} label="Trade area on a street grid">{(w, h) => { const g = Math.min(w / (GX + 0.5), h / (GY + 0.5)), ox = (w - g * (GX - 1)) / 2, oy = (h - g * (GY - 1)) / 2; const X = (x: number) => ox + x * g, Y = (y: number) => oy + y * g; return <>
      <rect x={X(0) - g / 2} y={Y(0) - g / 2} width={g * GX} height={g * GY} rx={14} fill="#f6efdd" /><rect x={X(RIVER - 0.8)} y={Y(0) - g / 2} width={g * 0.6} height={g * GY} fill="#b9dbf1" />{bridges.map(b => <rect key={b} x={X(RIVER - 0.95)} y={Y(b) - 4} width={g * 0.9} height={8} rx={2} fill="#b59a6a" />)}
      <g stroke="#fffdf7" strokeWidth={2}>{Array.from({ length: GY }, (_, y) => <path key={y} d={`M${X(0)},${Y(y)}H${X(RIVER - 1)}M${X(RIVER)},${Y(y)}H${X(GX - 1)}`} strokeWidth={y === 7 ? 5 : 2} />)}{Array.from({ length: GX }, (_, x) => <path key={x} d={`M${X(x)},${Y(0)}V${Y(GY - 1)}`} strokeWidth={x === 6 ? 5 : 2} />)}</g>
      {pop.map((p, i) => { const x = i % GX, y = Math.floor(i / GX), b = bands.findIndex(m => inT(i, m)); return <circle key={i} cx={X(x)} cy={Y(y)} r={1.8 + (Math.sqrt(p) * g) / 34} fill={b >= 0 ? bc[b] : '#d8cfb9'} style={{ cursor: 'pointer' }} onClick={() => setShop({ x, y })} onPointerEnter={tip(<>{p} residents<br />{isFinite(T[i]) ? `${T[i].toFixed(1)} min` : 'unreachable'}</>).onPointerEnter} onPointerLeave={tip('').onPointerLeave} /> })}
      {circle && <><clipPath id="ta"><rect x={X(0) - g / 2} y={Y(0) - g / 2} width={g * GX} height={g * GY} /></clipPath><circle clipPath="url(#ta)" cx={X(shop.x)} cy={Y(shop.y)} r={(R / cell) * g} fill="none" stroke={C[1]} strokeWidth={2} strokeDasharray="6 5" pointerEvents="none" /></>}
      <path d={`M${X(shop.x)},${Y(shop.y)}c-11,-14 -15,-19 -15,-26a15,15 0 0 1 30,0c0,7 -4,12 -15,26z`} fill={C[1]} stroke="#fff" strokeWidth={2} pointerEvents="none" /></> }}</Frame>
    <Legend items={[...bands.map((b, i) => ({ c: bc[i], l: `within ${b.toFixed(b % 1 ? 1 : 0)} min`, shape: 'dot' as const })), { c: C[1], l: 'straight-line radius at full speed', shape: 'line' as const }]} />
    <div className="grid2"><div><Slider label="Patience half-life" value={half} min={1} max={20} fmt={v => `${v} min`} onChange={setHalf} hint={`λ = ln 2 / ${half} = ${lam.toFixed(3)} per minute`} /><div className="stats"><Stat label="Weighted exposure" value={Math.round(wexp).toLocaleString()} note="residents × e^(−λt), an index" /><Stat label="Radius overstates by" value={net ? pct(rad / net - 1) : 'n/a'} /></div></div>
      <div><ChartTitle>Distance decay: how fast does patience fade?</ChartTitle><Frame h={210} label="Distance decay curve">{(w, h) => { const x = scaleLinear([0, 30], [40, w - 12]), y = scaleLinear([0, 1], [h - 40, 18]); const ln = line<number>().x(t => x(t)).y(t => y(decay(t, lam))); return <><AxisX x={x} y={h - 40} ticks={[0, 5, 10, 15, 20, 25, 30]} w0={40} w1={w - 12} label="Travel time (minutes)" /><AxisY y={y} x={40} x1={w - 12} ticks={[0, 0.5, 1]} /><path d={ln(Array.from({ length: 61 }, (_, i) => i / 2))!} fill="none" stroke={C[0]} strokeWidth={2.5} /><circle cx={x(half)} cy={y(0.5)} r={6} fill={C[1]} stroke="#fff" strokeWidth={2} /><text className="val" x={x(half) + 11} y={y(0.5) - 6}>half the pull at {half} min</text></> }}</Frame></div></div>
    <Note k="simulated">Invented grid city. Travel times come from a shortest-path calculation on the streets shown.</Note>
  </div>
}

/* ---------------- 09 traffic ---------------- */
const HOURS = [7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20]
const bell = (h: number, m: number, s: number) => Math.exp(-((h - m) ** 2) / (2 * s * s))
const SITES: Record<string, { R: number; E: number; V: number; A: number; d: string }> = { 'Station Corner': { R: 40, E: 65, V: 45, A: 95, d: 'beside the rail station' }, 'Campus Gate': { R: 70, E: 35, V: 60, A: 60, d: 'across from a university' }, 'Harbor Plaza': { R: 25, E: 45, V: 90, A: 50, d: 'near a museum and waterfront' } }
const STREAM = [{ k: 'R', l: 'Residents', c: C[0], t: (h: number) => 0.35 + 0.65 * bell(h, 18.500, 2.200) }, { k: 'E', l: 'Workers', c: C[1], t: (h: number) => 0.1 + 0.9 * (0.7 * bell(h, 8.500, 1) + bell(h, 12.500, 1.100) + 0.6 * bell(h, 17.500, 1)) }, { k: 'V', l: 'Visitors', c: C[2], t: (h: number) => 0.08 + 0.92 * bell(h, 14.500, 2.800) }] as const
export function Traffic() {
  const [b, setB] = useState({ R: 5, E: 5, V: 3, A: 4 }); const [site, setSite] = useState('Station Corner')
  const st = SITES[site]; const val = (s: typeof st, h: number, k: 'R' | 'E' | 'V') => b[k] * s[k] * STREAM.find(x => x.k === k)!.t(h) * (1 + (b.A * s.A) / 1000)
  const tot = (s: typeof st) => sum(HOURS.flatMap(h => (['R', 'E', 'V'] as const).map(k => val(s, h, k)))); const mx = Math.max(...Object.values(SITES).flatMap(s => HOURS.map(h => val(s, h, 'R') + val(s, h, 'E') + val(s, h, 'V'))))
  const peak = HOURS.reduce((p, h) => { const v = val(st, h, 'R') + val(st, h, 'E') + val(st, h, 'V'); return v > p.v ? { h, v } : p }, { h: 0, v: -1 }).h; const hl = (h: number) => `${((h + 11) % 12) + 1} ${h < 12 ? 'am' : 'pm'}`
  return <Two controls={<><Seg label="Corner" value={site} onChange={setSite} options={Object.keys(SITES).map(v => ({ v, l: v }))} /><p className="hint">{site}: {st.d}</p>{([['R', 'β₁ Residents matter'], ['E', 'β₂ Employment matters'], ['V', 'β₃ Visitors matter'], ['A', 'β₄ Access matters']] as const).map(([k, l]) => <Slider key={k} label={l} value={b[k]} min={0} max={10} onChange={v => setB({ ...b, [k]: v })} />)}</>}>
    <ChartTitle sub="Stacked relative exposure by hour. Units are arbitrary.">{site} peaks around {hl(peak)} for this business</ChartTitle>
    <Frame h={270} label="Traffic by hour">{(w, h) => { const bw = (w - 46) / HOURS.length, y = scaleLinear([0, mx], [h - 40, 12]); return <><AxisY y={y} x={40} x1={w} ticks={y.ticks(3)} fmt={kfmt} />{HOURS.map((hr, i) => { let acc = 0; return <g key={hr}>{STREAM.map(s => { const v = val(st, hr, s.k as 'R'); const y1 = y(acc + v), hh = y(acc) - y1; acc += v; return <rect key={s.k} className="anim" x={44 + i * bw} y={y1 + 1} width={Math.max(4, bw - 4)} height={Math.max(0, hh - 2)} rx={3} fill={s.c} {...tip(<><b>{hl(hr)}</b> {s.l}: {v.toFixed(0)}</>)} tabIndex={-1} /> })}{(i % 2 === 0 || w > 600) && <text className="axl" x={44 + i * bw + bw / 2 - 2} y={h - 20} textAnchor="middle">{hl(hr)}</text>}</g> })}</> }}</Frame>
    <Legend items={STREAM.map(s => ({ c: s.c, l: s.l }))} />
    <ChartTitle>Which corner suits these priorities?</ChartTitle>
    <HBars label="Total by corner" data={Object.entries(SITES).map(([l, s]) => ({ l, v: tot(s), c: l === site ? C[4] : '#cfc5ad' }))} fmt={v => kfmt(v)} labelW={116} />
    <Note k="simulated">Invented streams. Your mission uses official counts where they exist and labels everything else a proxy.</Note>
  </Two>
}
