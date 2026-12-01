import { useState } from 'react'

/* Original procedural isometric city. One unit = one tile. */
const TW = 42, TH = 21, ZH = 24
const P = (x: number, y: number, z = 0): [number, number] => [(x - y) * TW, (x + y) * TH - z * ZH]
const pts = (a: [number, number][]) => a.map(p => p.map(n => n.toFixed(1)).join(',')).join(' ')
const dark = (hex: string, k: number) => { const n = parseInt(hex.slice(1), 16); const f = (c: number) => Math.round(c * k); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})` }

function Box({ x, y, w, d, h, c, z = 0, win, roof }: { x: number; y: number; w: number; d: number; h: number; c: string; z?: number; win?: string; roof?: string }) {
  const wins: React.ReactNode[] = []
  if (win) {
    const floors = Math.max(1, Math.round(h / 0.85)), nL = Math.max(2, Math.round(w * 2.4)), nR = Math.max(2, Math.round(d * 2.4)), fh = h / floors
    for (let f = 0; f < floors; f++) {
      const z0 = z + f * fh + fh * 0.3, z1 = z + f * fh + fh * 0.78
      for (let i = 0; i < nL; i++) { const a = x + (w * (i + 0.22)) / nL, b = x + (w * (i + 0.78)) / nL; wins.push(<polygon key={`l${f}${i}`} points={pts([P(a, y + d, z0), P(b, y + d, z0), P(b, y + d, z1), P(a, y + d, z1)])} fill={win} opacity={(i * 7 + f * 5) % 4 ? 0.85 : 0.5} />) }
      for (let i = 0; i < nR; i++) { const a = y + (d * (i + 0.22)) / nR, b = y + (d * (i + 0.78)) / nR; wins.push(<polygon key={`r${f}${i}`} points={pts([P(x + w, a, z0), P(x + w, b, z0), P(x + w, b, z1), P(x + w, a, z1)])} fill={win} opacity={(i * 3 + f * 5) % 4 ? 0.7 : 0.4} />) }
    }
  }
  return <g><polygon points={pts([P(x, y + d, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x, y + d, z + h)])} fill={dark(c, 0.93)} /><polygon points={pts([P(x + w, y, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x + w, y, z + h)])} fill={dark(c, 0.82)} /><polygon points={pts([P(x, y, z + h), P(x + w, y, z + h), P(x + w, y + d, z + h), P(x, y + d, z + h)])} fill={roof ?? c} />{wins}</g>
}
function Gable({ x, y, w, d, z, h, c }: { x: number; y: number; w: number; d: number; z: number; h: number; c: string }) {
  const m = y + d / 2
  return <g><polygon points={pts([P(x + w, y, z), P(x + w, y + d, z), P(x + w, m, z + h)])} fill={dark(c, 0.72)} /><polygon points={pts([P(x, y + d, z), P(x + w, y + d, z), P(x + w, m, z + h), P(x, m, z + h)])} fill={c} /><polygon points={pts([P(x, y, z), P(x + w, y, z), P(x + w, m, z + h), P(x, m, z + h)])} fill={dark(c, 0.9)} /></g>
}
function Tree({ x, y, s = 1, c = '#8cc3a0' }: { x: number; y: number; s?: number; c?: string }) {
  const [a, b] = P(x, y); return <g><ellipse cx={a + 3} cy={b + 1} rx={9 * s} ry={4 * s} fill="#2b3350" opacity={0.08} /><rect x={a - 1.5} y={b - 8 * s} width={3} height={9 * s} fill="#b59a6a" /><circle cx={a} cy={b - 15 * s} r={10 * s} fill={c} /><circle cx={a - 3 * s} cy={b - 18 * s} r={6 * s} fill="#fff" opacity={0.2} /></g>
}
function Awning({ x, y, w, z, c }: { x: number; y: number; w: number; z: number; c: string }) {
  const n = Math.round(w * 5); return <g>{Array.from({ length: n }, (_, i) => { const a = x + (w * i) / n, b = x + (w * (i + 1)) / n; return <polygon key={i} points={pts([P(a, y, z), P(b, y, z), P(b, y + 0.3, z - 0.25), P(a, y + 0.3, z - 0.25)])} fill={i % 2 ? '#fffdf7' : c} /> })}</g>
}
interface B { id: string; l: string; x: number; y: number; h: number; q: string; need: string; m: number; art: React.ReactNode }
const B: B[] = [
  { id: 'hq', l: 'Corporate headquarters', x: 0.6, y: 0.6, h: 6, q: 'Where can we attract talent and host partners?', need: 'Talent, transit, meeting access', m: 9, art: <><Box x={0.2} y={0.2} w={1.500} d={1.500} h={1} c="#c9b8ee" /><Box x={0.4} y={0.4} w={1.100} d={1.100} h={4.600} z={1} c="#dcd2f3" win="#fffdf7" roof="#efe9fb" /></> },
  { id: 'office', l: 'Professional office', x: 3.4, y: 0.5, h: 3.4, q: 'Do clients visit us, or do we visit them?', need: 'Client access, credibility, parking', m: 1, art: <Box x={0.2} y={0.3} w={1.6} d={1.3} h={3} c="#cbe3f5" win="#fffdf7" roof="#e2f0fa" /> },
  { id: 'soft', l: 'Software engineering studio', x: 6.3, y: 0.5, h: 3.2, q: 'Can our people get here, and do they need to?', need: 'Commute shed, fast internet, flexible space', m: 10, art: <><Box x={0.1} y={0.2} w={1.8} d={1.4} h={1.3} c="#c5e8d7" win="#fffdf7" /><Box x={0.3} y={0.3} w={1.2} d={1} h={1.3} z={1.3} c="#d9f0e4" win="#8fc9dd" roof="#eef8f2" /></> },
  { id: 'cafe', l: 'Restaurant or café', x: 3.4, y: 3.5, h: 1.9, q: 'Who walks past, and at what hour?', need: 'Foot traffic, visibility, kitchen permits', m: 9, art: <><Box x={0.1} y={0.3} w={1.700} d={1.200} h={1.500} c="#fbd9c3" win="#fffdf7" roof="#fde9dc" /><Awning x={0.15} y={1.5} w={1.6} z={0.95} c="#d96a3a" /></> },
  { id: 'shop', l: 'Retail storefront', x: 0.6, y: 3.5, h: 2.2, q: 'Should we sit beside rivals or away from them?', need: 'Trade area, complements, fair rent', m: 6, art: <><Box x={0.2} y={0.3} w={1.500} d={1.200} h={1.800} c="#fbe8a6" win="#fffdf7" roof="#fdf3cd" /><Awning x={0.25} y={1.5} w={1.4} z={0.95} c="#2a9d7c" /></> },
  { id: 'fit', l: 'Fitness or wellness studio', x: 6.3, y: 3.5, h: 1.8, q: 'How far will members travel three times a week?', need: 'Drive time, floor space, parking', m: 8, art: <><Box x={0} y={0.2} w={2} d={1.5} h={1.3} c="#dcd2f3" win="#fffdf7" /><Gable x={0} y={0.2} w={2} d={1.5} z={1.3} h={0.6} c="#b7a3e2" /></> },
  { id: 'ecom', l: 'E-commerce business', x: 0.6, y: 6.5, h: 1.9, q: 'Where should the inventory live?', need: 'Shipping zones, storage, platforms', m: 1, art: <><Box x={0.4} y={0.4} w={1.100} d={1.100} h={1.100} c="#fffaf0" win="#8fbee3" /><Gable x={0.3} y={0.3} w={1.3} d={1.3} z={1.1} h={0.8} c="#e58f6a" /></> },
  { id: 'ware', l: 'Warehouse and fulfillment', x: 3.2, y: 6.4, h: 1.7, q: 'Which highway ramp saves us an hour?', need: 'Loading, ceiling height, road access', m: 8, art: <><Box x={0} y={0.1} w={2.3} d={1.700} h={1.300} c="#e9dfc6" roof="#f6efdd" /><polygon points={pts([P(0.3, 1.8, 0), P(0.8, 1.8, 0), P(0.8, 1.8, 0.8), P(0.3, 1.8, 0.8)])} fill="#8fbee3" /><polygon points={pts([P(1.2, 1.8, 0), P(1.7, 1.8, 0), P(1.7, 1.8, 0.8), P(1.2, 1.8, 0.8)])} fill="#8fbee3" /></> },
  { id: 'make', l: 'Manufacturing facility', x: 6.3, y: 6.4, h: 2.9, q: 'Is this use allowed here, and can trucks reach it?', need: 'Zoning, power, suppliers', m: 15, art: <><Box x={0} y={0.1} w={2} d={1.6} h={1.2} c="#cfe0c3" win="#fffdf7" /><Box x={0.2} y={0.2} w={0.350} d={0.350} h={1.800} z={1.2} c="#b7cfa6" /><Gable x={0.7} y={0.1} w={0.6} d={1.6} z={1.2} h={0.5} c="#a9c596" /><Gable x={1.35} y={0.1} w={0.6} d={1.6} z={1.2} h={0.5} c="#a9c596" /></> },
  { id: 'cowork', l: 'Technology startup', x: 9.1, y: 0.5, h: 3.6, q: 'How little space can we commit to?', need: 'Coworking, mentors, investors, talent', m: 11, art: <><Box x={0.2} y={0.3} w={1.200} d={1.200} h={3.200} c="#fbd9c3" win="#fffdf7" roof="#fdebdf" /><Tree x={0.8} y={0.9} /></> },
  { id: 'app', l: 'App-based or digital business', x: 9.1, y: 3.4, h: 3.2, q: 'Which campus or city should we launch in first?', need: 'Launch market, partners, remote team', m: 2, art: (() => { const [a, b] = P(0.8, 0.8); return <><Box x={0.3} y={0.3} w={1.100} d={1.100} h={0.300} c="#cbe3f5" /><g transform={`translate(${a},${b})`}><rect x={-17} y={-74} width={34} height={64} rx={7} fill="#2b3350" /><rect x={-13} y={-68} width={26} height={50} rx={3} fill="#cbe3f5" /><circle cx={0} cy={-48} r={7} fill="#d96a3a" /><rect x={-9} y={-34} width={18} height={4} rx={2} fill="#fff" /><rect x={-9} y={-27} width={12} height={4} rx={2} fill="#fff" /></g></> })() },
  { id: 'hyb', l: 'Hybrid physical and digital', x: 9.1, y: 6.4, h: 2.2, q: 'What should the store do that the website cannot?', need: 'Showroom, pickup, online reach', m: 13, art: <><Box x={0.2} y={0.2} w={1.4} d={1.4} h={1} c="#fbe8a6" win="#fffdf7" /><Box x={0.4} y={0.4} w={1} d={1} h={0.9} z={1} c="#c5e8d7" win="#fffdf7" roof="#e3f4ec" /></> },
]
const VAN: B = { id: 'van', l: 'Mobile service', x: 4, y: 2.7, h: 1, q: 'How many jobs fit in a day of driving?', need: 'Service area, route time, vehicle base', m: 8, art: null }
const van = (c: string) => { const o = 0; return <><Box x={o} y={0.1} w={0.62} d={0.34} h={0.46} z={0.1} c={c} roof="#fffdf7" /><Box x={0.62} y={0.1} w={0.24} d={0.34} h={0.3} z={0.1} c="#8fbee3" /></> }

export function IsoCity({ still = false }: { still?: boolean }) {
  const [sel, setSel] = useState('cafe'); const s = [...B, VAN].find(b => b.id === sel)!
  const X1 = 11.6, Y1 = 9.1
  const roadY = [2.45, 5.5], roadX = [2.6, 5.6, 8.45]
  const pick = (b: B) => still ? { className: 'bld' } : ({ role: 'button', tabIndex: 0, 'aria-label': `${b.l}. ${b.need}`, 'aria-pressed': b.id === sel, className: `bld ${b.id === sel ? 'on' : ''}`, onClick: () => setSel(b.id), onFocus: () => setSel(b.id), onKeyDown: (e: any) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), setSel(b.id)) })
  const order = [...B].sort((a, b) => a.x + a.y - (b.x + b.y))
  const r0 = P(0.2, roadY[0] + 0.15), r1 = P(X1 - 1.1, roadY[0] + 0.15)
  const pin = P(s.x + (s.id === 'van' ? 0 : 0.9), s.y + 0.9, s.h + 0.4)
  return <div className="city">
    <svg viewBox="-410 -108 920 600" role={still ? 'img' : 'group'} aria-label={still ? 'Miniature city' : 'Miniature city. Select a business to see what it needs from a place.'}>
      <ellipse cx={55} cy={300} rx={420} ry={170} fill="#bfe0cf" opacity={0.28} />
      <polygon points={pts([P(0, Y1), P(X1, Y1), P(X1, Y1, -0.7), P(0, Y1, -0.7)])} fill="#d9c9a3" /><polygon points={pts([P(X1, 0), P(X1, Y1), P(X1, Y1, -0.7), P(X1, 0, -0.7)])} fill="#c9b78d" />
      <polygon points={pts([P(0, 0), P(X1, 0), P(X1, Y1), P(0, Y1)])} fill="#dcebd2" />
      {roadY.map(y => <g key={y}><polygon points={pts([P(0, y), P(X1, y), P(X1, y + 0.62), P(0, y + 0.62)])} fill="#f7f0e0" /><path d={`M${P(0, y + 0.31)}L${P(X1, y + 0.31)}`} stroke="#d8cdb3" strokeDasharray="8 8" /></g>)}
      {roadX.map(x => <g key={x}><polygon points={pts([P(x, 0), P(x + 0.5, 0), P(x + 0.5, Y1), P(x, Y1)])} fill="#f7f0e0" /><path d={`M${P(x + 0.25, 0)}L${P(x + 0.25, Y1)}`} stroke="#d8cdb3" strokeDasharray="8 8" /></g>)}
      <polygon points={pts([P(X1 - 0.5, 0), P(X1, 0), P(X1, Y1), P(X1 - 0.9, Y1)])} fill="#b9dbf1" />
      {[[0.2, 2.2], [2.2, 0.3], [5.2, 2.2], [5.3, 0.4], [8.1, 2.1], [2.3, 5.2], [5.25, 5.2], [8.1, 5.1], [10.7, 2.2]].map(([x, y], i) => <Tree key={i} x={x} y={y} s={0.75 + (i % 3) * 0.12} c={i % 2 ? '#8cc3a0' : '#a9cf9a'} />)}
      {order.filter(b => b.y < 2).map(b => { const [ox, oy] = P(b.x, b.y); const foot = P(0.9, 0.9); return <g key={b.id} {...pick(b) as any} transform={`translate(${ox},${oy})`}><polygon className="lot" points={pts([P(0, 0), P(2, 0), P(2, 1.85), P(0, 1.85)])} /><g className="lift">{b.art}</g><title>{b.l}</title><circle cx={foot[0]} cy={foot[1]} r={1} fill="none" /></g> })}
      <g {...pick(VAN) as any}><g className="van" style={{ '--x0': `${r0[0]}px`, '--y0': `${r0[1]}px`, '--x1': `${r1[0]}px`, '--y1': `${r1[1]}px` } as any}>{van('#f2b285')}<title>Mobile service</title></g></g>
      {order.filter(b => b.y >= 2).map(b => { const [ox, oy] = P(b.x, b.y); const foot = P(0.9, 0.9); return <g key={b.id} {...pick(b) as any} transform={`translate(${ox},${oy})`}><polygon className="lot" points={pts([P(0, 0), P(2, 0), P(2, 1.85), P(0, 1.85)])} /><g className="lift">{b.art}</g><title>{b.l}</title><circle cx={foot[0]} cy={foot[1]} r={1} fill="none" /></g> })}
      {[[0.2, 6.2], [2.3, 8.5], [5.3, 8.6], [8.2, 8.6], [10.7, 5.2], [10.5, 8.6], [0.3, 8.7]].map(([x, y], i) => <Tree key={i} x={x} y={y} s={0.85} />)}
      {!still && s.id !== 'van' && <g className="pin" style={{ transform: `translate(${pin[0]}px,${pin[1]}px)` }} pointerEvents="none"><path d="M0,0c-11,-14 -15,-19 -15,-26a15,15 0 0 1 30,0c0,7 -4,12 -15,26z" fill="#d96a3a" stroke="#fffdf7" strokeWidth={3} /><circle cy={-26} r={5.500} fill="#fffdf7" /></g>}
    </svg>
    {!still && <div className="city-card" aria-live="polite"><strong>{s.l}</strong><p>{s.q}</p><span>{s.need}</span></div>}
  </div>
}
