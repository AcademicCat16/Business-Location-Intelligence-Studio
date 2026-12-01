import { useEffect, useId, useRef, useState, type ReactNode, type SVGProps } from 'react'
import katex from 'katex'

export const C = ['#3b82c4', '#d96a3a', '#2a9d7c', '#8b6bd0', '#b88a10']
export const INK = '#2b3350', MUTED = '#5f6684', LINE = '#e6dcc6', PAPER = '#fffdf7'
export const SEQ = ['#e3effa', '#bcd9f1', '#8fbee3', '#5f9fd1', '#3b7fb9', '#235f94', '#16456f']
export const GREENS = ['#e2f3ea', '#bfe3d0', '#92ceb2', '#5fb491', '#379574', '#1f7559', '#125441']
export const money = (x: number, d = 0) => (x < 0 ? '−$' : '$') + Math.abs(x).toLocaleString('en-US', { maximumFractionDigits: d, minimumFractionDigits: d })
export const kfmt = (x: number) => Math.abs(x) >= 1e6 ? `${+(x / 1e6).toFixed(1)}M` : Math.abs(x) >= 1000 ? `${+(x / 1000).toFixed(1)}k` : `${+x.toFixed(1)}`
export const mk = (x: number) => (x < 0 ? '−$' : '$') + (Math.abs(x) < 1000 ? Math.round(Math.abs(x)) : kfmt(Math.abs(x)))
export const pct = (x: number, d = 0) => `${(100 * x).toFixed(d)}%`

export function Tex({ tex, block = false }: { tex: string; block?: boolean }) {
  const html = katex.renderToString(tex, { displayMode: block, throwOnError: false, strict: false })
  return <span className={block ? 'tex-block' : undefined} dangerouslySetInnerHTML={{ __html: html }} />
}

/* ---------- shared tooltip ---------- */
let tipSet: ((t: { x: number; y: number; text: ReactNode } | null) => void) | null = null
export function TipHost() {
  const [t, set] = useState<{ x: number; y: number; text: ReactNode } | null>(null)
  useEffect(() => {
    tipSet = set
    const hide = () => set(null)
    window.addEventListener('scroll', hide, { passive: true }); window.addEventListener('hashchange', hide)
    return () => { tipSet = null; window.removeEventListener('scroll', hide); window.removeEventListener('hashchange', hide) }
  }, [])
  if (!t) return null
  const left = Math.min(Math.max(t.x, 110), window.innerWidth - 110)
  return <div className="tip" style={{ left, top: t.y }} role="status">{t.text}</div>
}
export function tip(text: ReactNode): SVGProps<any> {
  const at = (e: any) => tipSet?.({ x: e.clientX, y: e.clientY - 14, text })
  return {
    onPointerEnter: at, onPointerMove: at, onPointerLeave: () => tipSet?.(null), tabIndex: 0,
    onFocus: (e: any) => { const b = e.currentTarget.getBoundingClientRect(); tipSet?.({ x: b.x + b.width / 2, y: b.y - 8, text }) },
    onBlur: () => tipSet?.(null),
  }
}

/* ---------- sizing ---------- */
export function useWidth<T extends HTMLElement>(init = 640) {
  const ref = useRef<T>(null); const [w, setW] = useState(init)
  useEffect(() => {
    if (!ref.current) return
    const ro = new ResizeObserver(([e]) => e.contentRect.width > 0 && setW(Math.round(e.contentRect.width)))
    ro.observe(ref.current); return () => ro.disconnect()
  }, [])
  return [ref, w] as const
}
export function Frame({ h, label, children, className = '' }: { h: number | ((w: number) => number); label: string; children: (w: number, h: number) => ReactNode; className?: string }) {
  const [ref, w] = useWidth<HTMLDivElement>()
  const H = typeof h === 'function' ? h(w) : h
  return <div ref={ref} className={`frame ${className}`}><svg width={w} height={H} viewBox={`0 0 ${w} ${H}`} role="group" aria-label={label}>{children(w, H)}</svg></div>
}

/* ---------- controls ---------- */
export function Slider({ label, value, min, max, step = 1, onChange, fmt = String, hint }: { label: string; value: number; min: number; max: number; step?: number; onChange: (n: number) => void; fmt?: (n: number) => string; hint?: string }) {
  const id = useId()
  return <div className="ctl"><label htmlFor={id}><span>{label}</span><output htmlFor={id}>{fmt(value)}</output></label>
    <input id={id} type="range" min={min} max={max} step={step} value={value} aria-valuetext={fmt(value)} style={{ '--p': `${(100 * (value - min)) / (max - min)}%` } as any} onChange={e => onChange(+e.target.value)} />
    {hint && <small>{hint}</small>}</div>
}
export function Seg<T extends string | number>({ label, value, options, onChange }: { label: string; value: T; options: { v: T; l: string }[]; onChange: (v: T) => void }) {
  return <div className="ctl"><span className="ctl-l">{label}</span><div className="seg" role="group" aria-label={label}>
    {options.map(o => <button key={String(o.v)} type="button" aria-pressed={o.v === value} onClick={() => onChange(o.v)}>{o.l}</button>)}</div></div>
}
export function Pick<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: { v: T; l: string }[]; onChange: (v: T) => void }) {
  const id = useId()
  return <div className="ctl"><label htmlFor={id}><span>{label}</span></label><select id={id} value={value} onChange={e => onChange(e.target.value as T)}>{options.map(o => <option key={o.v} value={o.v}>{o.l}</option>)}</select></div>
}
export function Check({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  return <label className="check"><input type="checkbox" checked={value} onChange={e => onChange(e.target.checked)} /><span>{label}</span></label>
}
export function Stat({ label, value, note }: { label: string; value: ReactNode; note?: ReactNode }) {
  return <div className="stat"><span>{label}</span><strong>{value}</strong>{note && <small>{note}</small>}</div>
}
export type EvidenceKind = 'observed' | 'reported' | 'proxy' | 'assumption' | 'model' | 'simulated'
export const EVS: Record<EvidenceKind, string> = { observed: 'Measured in the real world', reported: 'Published by someone, such as a listing', proxy: 'A stand-in for something not measured', assumption: 'A value you chose', model: 'The output of a formula', simulated: 'A hypothetical scenario' }
export function Ev({ k, children }: { k: EvidenceKind; children?: ReactNode }) { return <span className={`ev ev-${k}`} title={EVS[k]}>{children ?? k}</span> }
export function Note({ k, children }: { k: EvidenceKind; children: ReactNode }) { return <p className="src"><Ev k={k} /> <span>{children}</span></p> }
export function Two({ controls, children }: { controls: ReactNode; children: ReactNode }) {
  return <div className="two"><div className="two-c">{controls}</div><div className="two-v">{children}</div></div>
}
export function Legend({ items }: { items: { c: string; l: string; shape?: 'line' | 'dot' | 'sq' | 'ring' }[] }) {
  return <ul className="legend">{items.map(i => <li key={i.l}><i className={i.shape ?? 'sq'} style={{ '--c': i.c } as any} />{i.l}</li>)}</ul>
}
export function ChartTitle({ children, sub }: { children: ReactNode; sub?: ReactNode }) { return <div className="ct"><h4>{children}</h4>{sub && <p>{sub}</p>}</div> }

/* ---------- axes ---------- */
export function AxisX({ x, y, ticks, fmt = String, label, w0, w1, grid }: { x: (n: number) => number; y: number; ticks: number[]; fmt?: (n: number) => string; label?: string; w0: number; w1: number; grid?: number }) {
  return <g className="axis"><line x1={w0} x2={w1} y1={y} y2={y} />{ticks.map(t => <g key={t}>{grid !== undefined && <line className="grid" x1={x(t)} x2={x(t)} y1={grid} y2={y} />}<text x={x(t)} y={y + 17} textAnchor="middle">{fmt(t)}</text></g>)}{label && <text className="axl" x={(w0 + w1) / 2} y={y + 36} textAnchor="middle">{label}</text>}</g>
}
export function AxisY({ y, x, ticks, fmt = String, label, x1 }: { y: (n: number) => number; x: number; ticks: number[]; fmt?: (n: number) => string; label?: string; x1: number }) {
  return <g className="axis">{ticks.map(t => <g key={t}><line className="grid" x1={x} x2={x1} y1={y(t)} y2={y(t)} /><text x={x - 8} y={y(t) + 4} textAnchor="end">{fmt(t)}</text></g>)}{label && <text className="axl" x={0} y={12}>{label}</text>}</g>
}

/** Horizontal bars with labels, hover, and optional reference line. */
export function HBars({ data, fmt = String, max, min = 0, refLine, refLabel, color = C[0], label, rowH = 38, labelW }: { data: { l: string; v: number; c?: string; t?: string; hollow?: boolean }[]; fmt?: (n: number) => string; max?: number; min?: number; refLine?: number; refLabel?: string; color?: string; label: string; rowH?: number; labelW?: number }) {
  return <Frame h={data.length * rowH + (refLine !== undefined ? 24 : 8)} label={label}>{w => {
    const L = labelW ?? Math.min(150, w * 0.34), R = 68, hi = max ?? Math.max(...data.map(d => d.v), refLine ?? 0, 1e-9), lo = Math.min(min, ...data.map(d => d.v))
    const x = (v: number) => L + ((v - lo) / (hi - lo || 1)) * (w - L - R)
    return <>
      {data.map((d, i) => { const a = x(Math.min(0, d.v) < lo ? lo : Math.min(Math.max(0, lo), d.v)), b = x(Math.max(Math.max(0, lo), d.v)); const col = d.c ?? color
        return <g key={d.l} {...tip(<><b>{d.l}</b><br />{d.t ?? fmt(d.v)}</>)}>
          <rect x={0} y={i * rowH} width={w} height={rowH} fill="transparent" />
          <text className="lab" x={L - 10} y={i * rowH + rowH / 2 + 4} textAnchor="end">{d.l}</text>
          <rect className="anim" x={a} y={i * rowH + rowH / 2 - 9} width={Math.max(1.5, b - a)} height={18} rx={4} fill={d.hollow ? PAPER : col} stroke={d.hollow ? col : 'none'} strokeDasharray={d.hollow ? '4 3' : undefined} strokeWidth={1.5} />
          <text className="val" x={b + 8} y={i * rowH + rowH / 2 + 4}>{fmt(d.v)}</text></g> })}
      {refLine !== undefined && <g><line x1={x(refLine)} x2={x(refLine)} y1={0} y2={data.length * rowH} stroke={INK} strokeWidth={1.5} /><text className="axl" x={x(refLine)} y={data.length * rowH + 16} textAnchor="middle">{refLabel}</text></g>}
      {lo < 0 && <line x1={x(0)} x2={x(0)} y1={0} y2={data.length * rowH} stroke={INK} strokeWidth={1} />}
    </> }}</Frame>
}

/* ---------- 3D ---------- */
export interface View { yaw: number; pitch: number }
export function project(v: View, cx: number, cy: number, s: number) {
  const cyaw = Math.cos(v.yaw), syaw = Math.sin(v.yaw), sp = Math.sin(v.pitch), cp = Math.cos(v.pitch)
  return (x: number, y: number, z: number) => {
    const X = x * cyaw - y * syaw, Y = x * syaw + y * cyaw
    return { x: cx + s * X, y: cy + s * (Y * sp - z * cp), d: Y * cp + z * sp }
  }
}
/** Drag to orbit, plus keyboard arrows. */
export function useOrbit(yaw = -0.6, pitch = 0.75) {
  const [view, setView] = useState<View>({ yaw, pitch }); const last = useRef<[number, number] | null>(null)
  const turn = (dx: number, dy: number) => setView(v => ({ yaw: v.yaw - dx, pitch: Math.max(0.2, Math.min(1.5, v.pitch + dy)) }))
  return {
    view, setView, handlers: {
      onPointerDown: (e: any) => { last.current = [e.clientX, e.clientY]; e.currentTarget.setPointerCapture?.(e.pointerId) },
      onPointerMove: (e: any) => { if (!last.current) return; turn((e.clientX - last.current[0]) * 0.008, (e.clientY - last.current[1]) * 0.006); last.current = [e.clientX, e.clientY] },
      onPointerUp: () => { last.current = null }, onPointerCancel: () => { last.current = null },
      onKeyDown: (e: any) => { const k: Record<string, [number, number]> = { ArrowLeft: [-0.1, 0], ArrowRight: [0.1, 0], ArrowUp: [0, -0.08], ArrowDown: [0, 0.08] }; if (k[e.key]) { e.preventDefault(); turn(...k[e.key]) } },
      tabIndex: 0, style: { touchAction: 'pan-y' as const, cursor: 'grab' },
    },
  }
}
export function Orbit({ o }: { o: ReturnType<typeof useOrbit> }) {
  return <div className="orbit"><Slider label="Rotate" value={Math.round(((o.view.yaw * 180) / Math.PI + 720) % 360)} min={0} max={360} fmt={n => `${n}°`} onChange={n => o.setView(v => ({ ...v, yaw: (n * Math.PI) / 180 }))} /><Slider label="Tilt" value={Math.round((o.view.pitch * 180) / Math.PI)} min={12} max={86} fmt={n => `${n}°`} onChange={n => o.setView(v => ({ ...v, pitch: (n * Math.PI) / 180 }))} /></div>
}
export const shade = (hex: string, k: number) => {
  const n = parseInt(hex.slice(1), 16); const f = (c: number) => Math.round(Math.max(0, Math.min(255, k < 1 ? c * k : c + (255 - c) * (k - 1))))
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`
}
export interface SurfaceProps { f: (u: number, v: number) => number; nx?: number; ny?: number; label: string; uLabel: string; vLabel: string; zLabel: string; uFmt: (t: number) => string; vFmt: (t: number) => string; zFmt: (z: number) => string; signed?: boolean; mark?: { u: number; v: number } ; tilt?: [number, number] }
/** Painter-sorted surface over the unit square. Works without WebGL. */
export function Surface({ f, nx = 22, ny = 22, label, uLabel, vLabel, zLabel, uFmt, vFmt, zFmt, signed, mark, tilt = [-0.7, 0.62] }: SurfaceProps) {
  const o = useOrbit(...tilt)
  const Z: number[][] = []; let lo = Infinity, hi = -Infinity
  for (let i = 0; i <= nx; i++) { Z.push([]); for (let j = 0; j <= ny; j++) { const z = f(i / nx, j / ny); Z[i].push(z); lo = Math.min(lo, z); hi = Math.max(hi, z) } }
  if (signed) { lo = Math.min(lo, 0); hi = Math.max(hi, 0) }
  const nz = (z: number) => ((z - lo) / (hi - lo || 1)) * 0.75
  const colr = (z: number) => signed ? (z >= 0 ? GREENS[Math.min(5, 1 + Math.floor((4.99 * z) / (hi || 1)))] : ['#fbe3d6', '#f6c8ae', '#eda784', '#e08a5e', '#cf6c3d'][Math.min(4, Math.floor((4.99 * z) / (lo || -1)))]) : SEQ[Math.min(6, Math.floor(6.99 * ((z - lo) / (hi - lo || 1))))]
  return <div>
    <div {...o.handlers} role="group" aria-label={`${label}. Drag or use arrow keys to rotate.`}>
      <Frame h={w => Math.min(430, Math.max(290, w * 0.62))} label={label}>{(w, h) => {
        const s = Math.min(w * 0.56, h * 0.66), P = project(o.view, w / 2, h * 0.6, s); const p = (u: number, v: number, z: number) => P(u - 0.5, v - 0.5, z - 0.1)
        const quads = []
        for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
          const pts = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([a, b]) => p(a / nx, b / ny, nz(Z[a][b])))
          const z = (Z[i][j] + Z[i + 1][j] + Z[i + 1][j + 1] + Z[i][j + 1]) / 4
          quads.push({ d: pts.reduce((q, t) => q + t.d, 0), path: pts.map(t => `${t.x.toFixed(1)},${t.y.toFixed(1)}`).join(' '), z, u: (i + 0.5) / nx, v: (j + 0.5) / ny })
        }
        quads.sort((a, b) => a.d - b.d)
        const base = [p(0, 0, 0), p(1, 0, 0), p(1, 1, 0), p(0, 1, 0)], z0 = nz(0)
        const U = p(0.5, 1.13, 0), V = p(1.15, 0.5, 0), m = mark && p(mark.u, mark.v, nz(f(mark.u, mark.v)))
        return <>
          <polygon points={base.map(t => `${t.x},${t.y}`).join(' ')} fill="#f6efdd" stroke={LINE} />
          {quads.map((q, i) => <polygon key={i} points={q.path} fill={colr(q.z)} stroke="#fffdf7" strokeWidth={0.6} onPointerEnter={tip(<>{uLabel}: {uFmt(q.u)}<br />{vLabel}: {vFmt(q.v)}<br /><b>{zLabel}: {zFmt(q.z)}</b></>).onPointerEnter} onPointerLeave={tip('').onPointerLeave} />)}
          {signed && lo < 0 && hi > 0 && <polygon points={[[0, 0], [1, 0], [1, 1], [0, 1]].map(([a, b]) => { const t = p(a, b, z0); return `${t.x},${t.y}` }).join(' ')} fill="none" stroke={INK} strokeDasharray="3 4" />}
          {m && <g><circle cx={m.x} cy={m.y} r={7} fill={C[1]} stroke="#fff" strokeWidth={2} /><text className="val" x={m.x + 11} y={m.y - 8}>you are here</text></g>}
          <text className="axl" x={U.x} y={U.y + 8} textAnchor="middle">{uLabel} {uFmt(0)} to {uFmt(1)}</text>
          <text className="axl" x={V.x} y={V.y + 8} textAnchor="middle">{vLabel} {vFmt(0)} to {vFmt(1)}</text>
        </> }}</Frame>
    </div><Orbit o={o} /></div>
}
