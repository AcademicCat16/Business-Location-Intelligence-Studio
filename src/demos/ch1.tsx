import { useMemo, useRef, useState, useEffect } from 'react'
import { scaleLinear, scaleSqrt } from 'd3-scale'
import { C, INK, SEQ, AxisX, AxisY, ChartTitle, Check, Frame, HBars, Legend, Note, Pick, Seg, Slider, Stat, Two, kfmt, mk, money, pct, tip } from '../components/kit'
import { ASPECT, fit, pathOf, REF, SRC, TOWNS, type Area } from '../lib/geo'
import { LiveMap } from '../components/LiveMap'

export const reduced = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

/* ---------------- 00 distribution flow ---------------- */
type FlowNode = { id: string; l: string; c: number; r: number; k: 'supply' | 'make' | 'channel' | 'customer' }
const FLOWS: Record<string, { label: string; nodes: FlowNode[]; links: [string, string, 'goods' | 'info'][]; place: string[]; need: string }> = {
  store: { label: 'Storefront café', need: 'Physical site needed', place: ['Foot traffic and visibility', 'Lease and seating', 'Delivery radius'], nodes: [{ id: 's', l: 'Suppliers', c: 0, r: 1, k: 'supply' }, { id: 'k', l: 'Shop and kitchen', c: 1, r: 1, k: 'make' }, { id: 'd', l: 'Delivery app', c: 2, r: 0, k: 'channel' }, { id: 'w', l: 'Walk-in counter', c: 2, r: 2, k: 'channel' }, { id: 'c', l: 'Customers', c: 3, r: 1, k: 'customer' }], links: [['s', 'k', 'goods'], ['k', 'd', 'goods'], ['k', 'w', 'goods'], ['d', 'c', 'goods'], ['w', 'c', 'goods'], ['c', 'd', 'info']] },
  mobile: { label: 'Mobile service', need: 'A base and a service area', place: ['Service territory', 'Travel time between jobs', 'Vehicle storage and parking'], nodes: [{ id: 's', l: 'Supply store', c: 0, r: 1, k: 'supply' }, { id: 'b', l: 'Home base', c: 1, r: 2, k: 'make' }, { id: 'a', l: 'Booking page', c: 1, r: 0, k: 'channel' }, { id: 'v', l: 'Van route', c: 2, r: 1, k: 'channel' }, { id: 'c', l: 'Customers at home', c: 3, r: 1, k: 'customer' }], links: [['s', 'b', 'goods'], ['b', 'v', 'goods'], ['a', 'v', 'info'], ['v', 'c', 'goods'], ['c', 'a', 'info']] },
  ecom: { label: 'E-commerce brand', need: 'Fulfillment, not frontage', place: ['Warehouse or 3PL location', 'Shipping zones and speed', 'Marketplace presence'], nodes: [{ id: 'm', l: 'Maker', c: 0, r: 1, k: 'supply' }, { id: 'f', l: 'Fulfillment partner', c: 1, r: 1, k: 'make' }, { id: 'w', l: 'Own website', c: 2, r: 0, k: 'channel' }, { id: 'p', l: 'Parcel carrier', c: 2, r: 2, k: 'channel' }, { id: 'c', l: 'Customers', c: 3, r: 1, k: 'customer' }], links: [['m', 'f', 'goods'], ['f', 'p', 'goods'], ['p', 'c', 'goods'], ['w', 'f', 'info'], ['c', 'w', 'info']] },
  app: { label: 'App or digital', need: 'A launch market', place: ['Which campus or city launches first', 'App stores as channels', 'Where the team works'], nodes: [{ id: 't', l: 'Small team', c: 0, r: 1, k: 'supply' }, { id: 'p', l: 'Cloud product', c: 1, r: 1, k: 'make' }, { id: 's', l: 'App store', c: 2, r: 0, k: 'channel' }, { id: 'a', l: 'Campus launch partners', c: 2, r: 2, k: 'channel' }, { id: 'c', l: 'Users', c: 3, r: 1, k: 'customer' }], links: [['t', 'p', 'info'], ['p', 's', 'info'], ['p', 'a', 'info'], ['s', 'c', 'info'], ['a', 'c', 'info']] },
  soft: { label: 'Software studio', need: 'Talent and client access', place: ['Commute shed for talent', 'Meeting space near clients', 'Remote or coworking base'], nodes: [{ id: 't', l: 'Talent pool', c: 0, r: 0, k: 'supply' }, { id: 'u', l: 'University', c: 0, r: 2, k: 'supply' }, { id: 'o', l: 'Studio', c: 1, r: 1, k: 'make' }, { id: 'm', l: 'Client meetings', c: 2, r: 0, k: 'channel' }, { id: 'n', l: 'Online delivery', c: 2, r: 2, k: 'channel' }, { id: 'c', l: 'Business clients', c: 3, r: 1, k: 'customer' }], links: [['t', 'o', 'info'], ['u', 'o', 'info'], ['o', 'm', 'info'], ['o', 'n', 'info'], ['m', 'c', 'info'], ['n', 'c', 'info']] },
  maker: { label: 'Manufacturer', need: 'Industrial space and roads', place: ['Truck access and loading', 'Supplier distance', 'Zoning and power'], nodes: [{ id: 's', l: 'Materials', c: 0, r: 1, k: 'supply' }, { id: 'f', l: 'Workshop', c: 1, r: 1, k: 'make' }, { id: 'w', l: 'Wholesaler', c: 2, r: 0, k: 'channel' }, { id: 'r', l: 'Retail partners', c: 2, r: 2, k: 'channel' }, { id: 'c', l: 'End customers', c: 3, r: 1, k: 'customer' }], links: [['s', 'f', 'goods'], ['f', 'w', 'goods'], ['f', 'r', 'goods'], ['w', 'r', 'goods'], ['r', 'c', 'goods']] },
}
const KC = { supply: '#cbe3f5', make: '#fbe8a6', channel: '#dcd2f3', customer: '#fbd9c3' }
export function Flow() {
  const [k, setK] = useState('store'); const f = FLOWS[k]; const still = reduced()
  return <div>
    <Seg label="Business model" value={k} onChange={setK} options={Object.entries(FLOWS).map(([v, x]) => ({ v, l: x.label }))} />
    <Frame h={w => (w < 560 ? 420 : 300)} label={`Distribution flow for a ${f.label}`}>{(w, h) => {
      const vert = w < 560; const bw = vert ? Math.min(118, (w - 24) / 3) : Math.min(146, w / 4.7), bh = 52
      const pos = (n: FlowNode) => vert ? { x: 12 + bw / 2 + (n.r / 2) * (w - 24 - bw), y: 40 + (n.c / 3) * (h - 80) } : { x: bw / 2 + 6 + (n.c / 3) * (w - bw - 12), y: 46 + (n.r / 2) * (h - 92) }
      return <>{f.links.map(([a, b, t], i) => {
        const p = pos(f.nodes.find(n => n.id === a)!), q = pos(f.nodes.find(n => n.id === b)!), back = vert ? q.y < p.y : q.x < p.x, off = back ? -34 : 0
        const d = vert ? `M${p.x},${p.y} C${p.x + off},${(p.y + q.y) / 2} ${q.x + off},${(p.y + q.y) / 2} ${q.x},${q.y}` : `M${p.x},${p.y} C${(p.x + q.x) / 2},${p.y + off} ${(p.x + q.x) / 2},${q.y + off} ${q.x},${q.y}`
        const col = t === 'goods' ? C[1] : C[0]
        return <g key={k + i}><path d={d} fill="none" stroke={col} strokeWidth={2.5} strokeOpacity={0.45} strokeDasharray={t === 'info' ? '2 7' : undefined} strokeLinecap="round" />
          {!still && [0, 1].map(m => <circle key={m} r={4.500} fill={col}><animateMotion dur="3.6s" begin={`${-m * 1.8 - i * 0.4}s`} repeatCount="indefinite" path={d} /></circle>)}</g>
      })}{f.nodes.map(n => { const p = pos(n); const words = n.l.length > 14 ? [n.l.slice(0, n.l.indexOf(' ', 6) > 0 ? n.l.indexOf(' ', 6) : n.l.lastIndexOf(' ')), n.l.slice((n.l.indexOf(' ', 6) > 0 ? n.l.indexOf(' ', 6) : n.l.lastIndexOf(' ')) + 1)] : [n.l]
        return <g key={k + n.id} {...tip(<b>{n.l}</b>)}><rect x={p.x - bw / 2} y={p.y - bh / 2} width={bw} height={bh} rx={14} fill={KC[n.k]} stroke="#fffdf7" strokeWidth={3} />{words.map((t, i) => <text key={i} className="node" x={p.x} y={p.y + 4 + (i - (words.length - 1) / 2) * 16} textAnchor="middle">{t}</text>)}</g> })}</> }}</Frame>
    <Legend items={[{ c: C[1], l: 'goods or services in person', shape: 'line' }, { c: C[0], l: 'information or digital delivery', shape: 'line' }]} />
    <div className="chips"><strong>{f.need}:</strong>{f.place.map(p => <span key={p}>{p}</span>)}</div>
    <Note k="simulated">Illustrative business models. Arrows show direction only, not volume.</Note>
  </div>
}

/* ---------------- 01 selector ---------------- */
const NEEDS = ['Customer access', 'Space', 'Talent', 'Logistics', 'Digital reach']
const PLACES: { l: string; x: number[]; cost: number }[] = [
  { l: 'Downtown storefront', x: [96, 45, 50, 40, 35], cost: 76 }, { l: 'Neighborhood storefront', x: [88, 58, 40, 50, 30], cost: 52 }, { l: 'Professional office', x: [58, 68, 92, 20, 60], cost: 62 }, { l: 'Coworking desk', x: [42, 20, 88, 10, 78], cost: 24 }, { l: 'Industrial bay', x: [10, 98, 45, 90, 15], cost: 42 }, { l: 'Fulfillment partner', x: [8, 62, 8, 96, 62], cost: 30 }, { l: 'Vehicle or pop-up', x: [74, 8, 20, 62, 30], cost: 22 }, { l: 'Home base, online first', x: [35, 12, 40, 30, 92], cost: 8 },
]
const BIZ: Record<string, number[]> = {
  'Retail storefront': [10, 5, 2, 5, 3], 'Restaurant or café': [10, 6, 3, 4, 1], 'Fitness or wellness studio': [9, 8, 4, 1, 3], 'Software engineering studio': [3, 3, 10, 0, 8], 'Technology startup': [3, 2, 10, 1, 9], 'Professional office': [8, 7, 9, 0, 3], 'Corporate headquarters': [6, 9, 10, 0, 4], 'Manufacturing facility': [1, 10, 5, 10, 1], 'Warehouse or fulfillment center': [0, 10, 2, 10, 1], 'Mobile service': [9, 0, 1, 7, 3], 'E-commerce business': [3, 5, 2, 8, 10], 'App-based or digital business': [0, 0, 4, 0, 10], 'Hybrid physical and digital': [9, 6, 3, 5, 6],
}
export function Selector() {
  const [b, setB] = useState('Restaurant or café'); const [w, setW] = useState(BIZ[b]); const [cw, setCw] = useState(0.35)
  const tot = w.reduce((a, c) => a + c, 0) || 1
  const rows = PLACES.map(p => ({ l: p.l, ben: p.x.reduce((s, x, k) => s + (w[k] * x) / tot, 0), cost: p.cost })).map(p => ({ ...p, u: p.ben - cw * p.cost })).sort((a, c) => c.u - a.u)
  return <Two controls={<>
    <Pick label="Business type" value={b} options={Object.keys(BIZ).map(v => ({ v, l: v }))} onChange={v => { setB(v); setW(BIZ[v]) }} />
    {NEEDS.map((n, k) => <Slider key={n} label={n} value={w[k]} min={0} max={10} fmt={v => `${Math.round((100 * v) / tot)}%`} onChange={v => setW(w.map((x, i) => (i === k ? v : x)))} />)}
    <Slider label="Cost pressure" value={cw} min={0} max={1} step={0.05} fmt={v => v.toFixed(2)} onChange={setCw} hint="How strongly cost counts against a place" />
  </>}>
    <ChartTitle sub="Location utility U(j) = weighted benefits − cost pressure × cost, all on a 0 to 100 scale">For this business, {rows[0].l.toLowerCase()} leads</ChartTitle>
    <HBars label="Utility by place type" data={rows.map((r, i) => ({ l: r.l, v: r.u, c: i === 0 ? C[1] : C[0], t: `Benefit ${r.ben.toFixed(0)}, cost ${r.cost}, utility ${r.u.toFixed(0)}` }))} fmt={v => v.toFixed(0)} labelW={172} min={0} />
    <p className="take">Second choice: <b>{rows[1].l}</b>, {(rows[0].u - rows[1].u).toFixed(0)} points behind. {rows[0].u - rows[1].u < 4 ? 'That is close enough for your judgment to matter more than the score.' : 'Try raising cost pressure to see when the lead disappears.'}</p>
    <Note k="simulated">Ratings are invented for teaching. Your Codex mission builds ratings from your own venture.</Note>
  </Two>
}

/* ---------------- shared town map ---------------- */
export function TownMap({ fill, text, sel, onPick, label }: { fill: (a: Area) => string; text: (a: Area) => React.ReactNode; sel?: string[]; onPick?: (id: string) => void; label: string }) {
  return <Frame h={w => Math.min(540, w / ASPECT)} label={label}>{(w, h) => {
    const P = fit(w, h); const order = [...TOWNS].sort((a, b) => +!!sel?.includes(a.p.id) - +!!sel?.includes(b.p.id))
    return <>{order.map(f => <path key={f.p.id} d={pathOf(f, P)} fill={fill(f.p)} stroke={sel?.includes(f.p.id) ? INK : '#fffdf7'} strokeWidth={sel?.includes(f.p.id) ? 2.5 : 1.2} style={{ cursor: onPick ? 'pointer' : undefined }} {...tip(text(f.p))} role={onPick ? 'button' : undefined} aria-label={f.p.name} aria-pressed={onPick ? !!sel?.includes(f.p.id) : undefined} onClick={() => onPick?.(f.p.id)} onKeyDown={e => { if (onPick && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); onPick(f.p.id) } }} />)}
      {TOWNS.map(f => { const [x, y] = P(f.c); const show = sel?.includes(f.p.id) || (w > 520 && f.p.km2 > 48); return show && <text key={f.p.id} x={x} y={y + 4} textAnchor="middle" className={`town ${sel?.includes(f.p.id) ? 'on' : ''}`}>{f.p.name}</text> })}</> }}</Frame>
}
export const ramp = (v: number, lo: number, hi: number, cols = SEQ) => cols[Math.max(0, Math.min(cols.length - 1, Math.floor(((v - lo) / (hi - lo || 1)) * cols.length)))]
export function Ramp({ cols = SEQ, lo, hi, title }: { cols?: string[]; lo: string; hi: string; title: string }) {
  return <div className="ramp"><span>{title}</span><div><em>{lo}</em>{cols.map(c => <i key={c} style={{ background: c }} />)}<em>{hi}</em></div></div>
}
const SEG: Record<string, { l: string; get: (a: Area) => number; den: (a: Area) => number; u: string }> = {
  young: { l: 'Ages 18 to 34', get: a => a.a18_24 + a.a25_34, den: a => a.pop, u: 'all residents' },
  student: { l: 'Ages 18 to 24', get: a => a.a18_24, den: a => a.pop, u: 'all residents' },
  mid: { l: 'Ages 35 to 54', get: a => a.a35_54, den: a => a.pop, u: 'all residents' },
  kids: { l: 'Ages 5 to 17 and under 18', get: a => a.u18, den: a => a.pop, u: 'all residents' },
  older: { l: 'Ages 65 and over', get: a => a.a65, den: a => a.pop, u: 'all residents' },
  ba: { l: 'Bachelor’s degree or more', get: a => a.ba, den: a => a.ed25, u: 'residents 25 and over' },
  nocar: { l: 'Households with no vehicle', get: a => a.noveh, den: a => a.hh, u: 'households' },
}
SEG.kids.l = 'Under age 18'

/* ---------------- 02 markets ---------------- */
export function Markets() {
  const [sel, setSel] = useState(() => ['Fairfield', 'Norwalk', 'Bridgeport'].map(n => TOWNS.find(t => t.p.name === n)!.p.id))
  const [seg, setSeg] = useState('young'); const [share, setShare] = useState(8); const [freq, setFreq] = useState(24); const [price, setPrice] = useState(9)
  const S = SEG[seg]; const chosen = sel.map(id => TOWNS.find(t => t.p.id === id)!.p)
  const pick = (id: string) => setSel(s => (s.includes(id) ? (s.length > 1 ? s.filter(x => x !== id) : s) : [...s.slice(-2), id]))
  const vals = TOWNS.map(t => S.get(t.p)); const hi = Math.max(...vals); const mp = (a: Area) => S.get(a) * (share / 100) * freq * price
  const col = (id: string) => C[sel.indexOf(id)]
  return <div>
    <Two controls={<>
      <Pick label="Target segment" value={seg} options={['young', 'student', 'mid', 'kids', 'older'].map(v => ({ v, l: SEG[v].l }))} onChange={setSeg} />
      <Slider label="Buyer share" value={share} min={1} max={40} fmt={v => `${v}%`} onChange={setShare} hint="Assumption: would buy from any seller" />
      <Slider label="Purchases per year" value={freq} min={1} max={100} onChange={setFreq} />
      <Slider label="Price" value={price} min={1} max={120} fmt={v => money(v)} onChange={setPrice} />
      <p className="hint">Click towns to compare up to three. With a keyboard, use Tab and Enter.</p>
    </>}>
      <ChartTitle sub="Darker towns have more residents in the segment">Where is the target segment largest?</ChartTitle>
      <TownMap label="Map of 24 Connecticut towns" sel={sel} onPick={pick} fill={a => ramp(Math.sqrt(S.get(a)), 0, Math.sqrt(hi))} text={a => <><b>{a.name}</b><br />{S.l}: {S.get(a).toLocaleString()}<br />Population: {a.pop.toLocaleString()}<br />Median income: {a.inc ? `${a.inc >= 250000 ? '$250,000 or more (top-coded)' : `${money(a.inc)} ± ${money(a.incMoe ?? 0)}`}` : 'not published'}</>} />
      <Ramp lo="few" hi={kfmt(hi)} title={`${S.l} (square-root scale)`} />
    </Two>
    <div className="grid2">
      <div><ChartTitle sub="Bubble area shows segment size">Which market combines concentration and income?</ChartTitle>
        <Frame h={300} label="Market bubble chart">{(w, h) => {
          const xs = TOWNS.map(t => S.get(t.p) / t.p.pop), x = scaleLinear([0, Math.max(...xs) * 1.1], [52, w - 24]), y = scaleLinear([30000, 270000], [h - 46, 24]), r = scaleSqrt([0, hi], [2, 34])
          return <><AxisX x={x} y={h - 46} ticks={x.ticks(5)} fmt={v => pct(v)} w0={52} w1={w - 24} label={`Share of ${S.u}`} /><AxisY y={y} x={52} x1={w - 24} ticks={[50000, 100000, 150000, 200000, 250000]} fmt={mk} label="Median household income (published values stop at $250,000)" />
            {TOWNS.filter(t => t.p.inc).map(t => { const on = sel.includes(t.p.id); return <g key={t.p.id} {...tip(<><b>{t.p.name}</b><br />{pct(S.get(t.p) / t.p.pop, 1)} of residents<br />{S.get(t.p).toLocaleString()} people</>)}><circle className="anim" cx={x(S.get(t.p) / t.p.pop)} cy={y(t.p.inc!)} r={r(S.get(t.p))} fill={on ? col(t.p.id) : '#d9d3c3'} fillOpacity={on ? 0.75 : 0.5} stroke="#fffdf7" strokeWidth={2} /></g> })}
            {chosen.filter(a => a.inc).map(a => <text key={a.id} className="val" x={x(S.get(a) / a.pop)} y={y(a.inc!) - r(S.get(a)) - 5} textAnchor="middle">{a.name}</text>)}</> }}</Frame></div>
      <div><ChartTitle sub="An upper limit on category spending, not a sales forecast">Estimated market potential per year</ChartTitle>
        <HBars label="Market potential" data={chosen.map(a => ({ l: a.name, v: mp(a), c: col(a.id), t: `${S.get(a).toLocaleString()} × ${share}% × ${freq} × ${money(price)} = ${money(mp(a))}` }))} fmt={mk} labelW={110} rowH={52} /></div>
    </div>
    <Note k="observed">Population, age, and income: {SRC}</Note><Note k="assumption">Buyer share, purchases, and price come from the sliders.</Note>
  </div>
}

/* ---------------- 03 LQ ---------------- */
export function LQ() {
  const [seg, setSeg] = useState('student'); const [ref, setRef] = useState<'region' | 'CT' | 'US'>('region'); const [hover, setHover] = useState<string[]>([])
  const S = SEG[seg]; const R = ref === 'region' ? null : REF[ref]
  const base = R ? S.get(R) / S.den(R) : TOWNS.reduce((s, t) => s + S.get(t.p), 0) / TOWNS.reduce((s, t) => s + S.den(t.p), 0)
  const rows = TOWNS.map(t => ({ p: t.p, share: S.get(t.p) / S.den(t.p), lq: S.get(t.p) / S.den(t.p) / base })).sort((a, b) => b.lq - a.lq)
  const div = ['#b8743f', '#dfa878', '#f2d6bd', '#eeebe4', '#c9dff1', '#86b6dd', '#3b7fb9']; const dcol = (v: number) => div[Math.max(0, Math.min(6, Math.floor((Math.log2(v) + 1.05) / 0.3)))]
  const mx = Math.max(...TOWNS.map(t => S.get(t.p))); const top = rows[0]
  return <div>
    <div className="row"><Pick label="Segment" value={seg} options={Object.entries(SEG).map(([v, s]) => ({ v, l: s.l }))} onChange={setSeg} /><Seg label="Reference region" value={ref} onChange={setRef} options={[{ v: 'region', l: 'These 24 towns' }, { v: 'CT', l: 'Connecticut' }, { v: 'US', l: 'United States' }]} /></div>
    <div className="grid2">
      <div><ChartTitle sub={`Reference share: ${pct(base, 1)} of ${S.u}`}>{top.p.name} has the highest concentration (LQ {top.lq.toFixed(2)})</ChartTitle>
        <TownMap label="Location quotient map" sel={hover} onPick={id => setHover([id])} fill={a => dcol(S.get(a) / S.den(a) / base)} text={a => { const q = S.get(a) / S.den(a); return <><b>{a.name}</b><br />Share {pct(q, 1)}, LQ {(q / base).toFixed(2)}<br />Count {S.get(a).toLocaleString()}</> }} />
        <Ramp cols={div} lo="below 1" hi="above 1" title="Location quotient (neutral = about 1)" /></div>
      <div><ChartTitle sub="Dot size shows the count. A high LQ with a tiny dot is a trap.">Concentration and size are different questions</ChartTitle>
        <Frame h={Math.round(rows.length * 18.5 + 40)} label="Location quotient dot plot">{(w, h) => { const x = scaleLinear([0, Math.max(2, top.lq * 1.08)], [104, w - 18]), r = scaleSqrt([0, mx], [2.5, 13]); return <>
          <AxisX x={x} y={h - 30} ticks={x.ticks(5)} w0={104} w1={w - 18} grid={0} label="" /><line x1={x(1)} x2={x(1)} y1={0} y2={h - 30} stroke={INK} strokeWidth={1.5} />
          {rows.map((q, i) => <g key={q.p.id} {...tip(<><b>{q.p.name}</b><br />LQ {q.lq.toFixed(2)} (share {pct(q.share, 1)})<br />{S.get(q.p).toLocaleString()} {S.u === 'households' ? 'households' : 'people'}</>)} onClick={() => setHover([q.p.id])}><rect x={0} y={i * 18.5} width={w} height={18.5} fill={hover[0] === q.p.id ? '#fbe8a6' : 'transparent'} /><text className="lab" x={96} y={i * 18.5 + 13} textAnchor="end">{q.p.name}</text><circle className="anim" cx={x(q.lq)} cy={i * 18.5 + 9} r={r(S.get(q.p))} fill={q.lq >= 1 ? C[0] : '#c98a57'} stroke="#fffdf7" strokeWidth={1.5} fillOpacity={0.85} /></g>)}</> }}</Frame></div>
    </div>
    <Note k="observed">{SRC} Small-town estimates carry wide margins of error.</Note>
  </div>
}

/* ---------------- 04 above ---------------- */
const LAYERS = ['Streets', 'Homes', 'Commercial', 'Parking', 'Transit', 'Barriers', 'Anchors'] as const
const INSIGHT: Record<string, string> = { Streets: 'A tight grid in the west gives walkers many routes. The east has loops and dead ends.', Homes: 'Most homes sit east of the river, away from the shops.', Commercial: 'Shops line the main street and one small corner across the river.', Parking: 'Large lots behind the main street help drivers but hide rear entrances.', Transit: 'The station sends people along one path toward the main street.', Barriers: 'One bridge funnels every trip between homes and shops.', Anchors: 'The campus and the clinic create steady weekday visits at opposite ends.' }
export function Above() {
  const [on, setOn] = useState<Set<string>>(new Set(['Streets', 'Commercial'])); const [place, setPlace] = useState('0')
  const tog = (l: string) => setOn(s => { const n = new Set(s); n.has(l) ? n.delete(l) : n.add(l); return n })
  const has = (l: string) => on.has(l)
  const PL: { l: string; ll: [number, number]; q: string }[] = [{ l: 'Fairfield station area', ll: [41.1427, -73.2577], q: 'Fairfield Metro North Station, CT' }, { l: 'Downtown Bridgeport', ll: [41.1782, -73.1895], q: 'Downtown Bridgeport, CT' }, { l: 'South Norwalk', ll: [41.0957, -73.4216], q: 'South Norwalk Station, CT' }, { l: 'Downtown Danbury', ll: [41.3947, -73.4540], q: 'Danbury Station, CT' }]
  const p = PL[+place], [la, lo] = p.ll
  const homes = useMemo(() => Array.from({ length: 34 }, (_, i) => ({ x: 400 + (i % 7) * 32 + ((i * 7) % 9), y: 36 + Math.floor(i / 7) * 62 + ((i * 5) % 12) })).filter(h => Math.abs(h.y - 175) > 18), [])
  return <div>
    <div className="toggles" role="group" aria-label="Map layers">{LAYERS.map(l => <button key={l} type="button" aria-pressed={has(l)} onClick={() => tog(l)}>{l}</button>)}</div>
    <div className="frame"><svg viewBox="0 0 640 350" width="100%" role="img" aria-label="Schematic neighborhood with switchable layers">
      <rect width={640} height={350} rx={18} fill="#eef3e2" />
      {has('Barriers') && <><path d="M352,0 C330,90 372,140 350,200 S330,300 356,350" fill="none" stroke="#a9d3ee" strokeWidth={34} /><text className="town on" x={300} y={338}>river</text></>}
      {has('Streets') && <g stroke="#fffdf7" strokeWidth={9} fill="none" strokeLinecap="round">{[40, 100, 160, 220, 280].map(x => <path key={x} d={`M${x},14V336`} />)}{[50, 112, 238, 300].map(y => <path key={y} d={`M14,${y}H306`} />)}<path d="M14,175H626" strokeWidth={13} /><path d="M430,175V80Q430,40 480,40H560Q600,40 600,90V175" /><path d="M520,175V260Q520,310 470,310H420" /><path d="M570,175V300" /></g>}
      {has('Parking') && [[120, 124, 76, 34], [234, 190, 60, 38], [456, 190, 50, 34]].map(([x, y, w, h], i) => <g key={i} {...tip('Parking lot')}><rect x={x} y={y} width={w} height={h} rx={5} fill="#e4dfee" /><text className="town" x={x + w / 2} y={y + h / 2 + 5} textAnchor="middle">P</text></g>)}
      {has('Homes') && homes.map((h, i) => <path key={i} d={`M${h.x},${h.y}v-9l8,-7l8,7v9z`} fill="#f4b998" stroke="#fffdf7" />)}
      {has('Commercial') && <>{[54, 72, 110, 130, 176, 196, 234, 256, 290].map((x, i) => <rect key={x} x={x} y={i % 2 ? 183 : 148} width={16} height={18} rx={3} fill={C[1]} {...tip('Shop')} />)}{[444, 464, 484].map(x => <rect key={x} x={x} y={150} width={14} height={16} rx={3} fill={C[1]} {...tip('Corner shop')} />)}</>}
      {has('Transit') && <><path d="M0,330 L640,322" stroke={INK} strokeWidth={3} strokeDasharray="9 5" /><circle cx={160} cy={328} r={11} fill={C[0]} stroke="#fff" strokeWidth={3} {...tip('Rail station')} /><path d="M160,316V186" stroke={C[0]} strokeWidth={3} strokeDasharray="3 7" /></>}
      {has('Anchors') && <><g {...tip('Campus')}><rect x={46} y={58} width={108} height={46} rx={8} fill="#c9b8ee" /><text className="town on" x={100} y={86} textAnchor="middle">campus</text></g><g {...tip('Clinic')}><rect x={534} y={196} width={78} height={38} rx={8} fill="#c9b8ee" /><text className="town on" x={573} y={220} textAnchor="middle">clinic</text></g></>}
    </svg></div>
    <ul className="insights">{LAYERS.filter(has).map(l => <li key={l}><b>{l}.</b> {INSIGHT[l]}</li>)}</ul>
    <Note k="simulated">Schematic neighborhood, not to scale and not a real place.</Note>
    <ChartTitle sub="Look for the same paths, barriers, anchors, and edges">Now try it on a real map</ChartTitle>
    <Seg label="Place" value={place} onChange={setPlace} options={PL.map((x, i) => ({ v: String(i), l: x.l }))} />
    <LiveMap center={p.ll} zoom={15} label={`Street map of ${p.l}`} />
    <div className="links"><a href={`https://www.google.com/maps/@?api=1&map_action=map&center=${la},${lo}&zoom=17&basemap=satellite`} target="_blank" rel="noreferrer">Google Maps aerial</a><a href={`https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${la},${lo}`} target="_blank" rel="noreferrer">Street-level view</a><a href={`https://earth.google.com/web/search/${encodeURIComponent(p.q)}`} target="_blank" rel="noreferrer">Google Earth</a><a href={`https://www.openstreetmap.org/#map=17/${la}/${lo}`} target="_blank" rel="noreferrer">OpenStreetMap</a></div>
  </div>
}
export { SEG }
