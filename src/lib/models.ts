export const sum = (a: number[]) => a.reduce((s, x) => s + x, 0)
export const mean = (a: number[]) => sum(a) / a.length
export const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x))

/** Deterministic PRNG (mulberry32). */
export function rng(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export const lq = (t: number, p: number, T: number, P: number) => (t / p) / (T / P)
export const hhi = (shares: number[]) => { const s = sum(shares); return s ? sum(shares.map(x => (100 * x / s) ** 2)) : 0 }
export const decay = (t: number, lambda: number) => Math.exp(-lambda * t)
export const reilly = (D: number, pa: number, pb: number) => D / (1 + Math.sqrt(pb / pa))
export function huff(A: number[], d: number[], alpha: number, beta: number, dmin = 0.2) {
  const u = A.map((a, j) => a ** alpha * Math.max(d[j], dmin) ** -beta)
  const s = sum(u); return u.map(x => x / s)
}
export function softmax(v: number[]) { const m = Math.max(...v); const e = v.map(x => Math.exp(x - m)); const s = sum(e); return e.map(x => x / s) }
export const breakEven = (F: number, P: number, V: number) => (P > V ? F / (P - V) : null)
export const profit = (Q: number, P: number, V: number, F: number, cap = Infinity) => Math.min(Q, cap) * (P - V) - F
export const presentValue = (c0: number, flows: number[], r: number) => c0 + sum(flows.map((f, i) => f / (1 + r) ** (i + 1)))

/** Min-max to 0..1, higher is better. Ties become 1. */
export function minmax(col: number[], benefit: boolean) {
  const lo = Math.min(...col), hi = Math.max(...col)
  return col.map(x => (hi === lo ? 1 : benefit ? (x - lo) / (hi - lo) : (hi - x) / (hi - lo)))
}
export const normWeights = (w: number[]) => { const s = sum(w); return s ? w.map(x => x / s) : w.map(() => 1 / w.length) }
export function weighted(m: number[][], benefit: boolean[], w: number[]) {
  const W = normWeights(w); const cols = benefit.map((b, k) => minmax(m.map(r => r[k]), b))
  return m.map((_, j) => sum(W.map((wk, k) => wk * cols[k][j])))
}
export function topsis(m: number[][], benefit: boolean[], w: number[]) {
  const W = normWeights(w)
  const norms = benefit.map((_, k) => Math.sqrt(sum(m.map(r => r[k] ** 2))) || 1)
  const v = m.map(r => r.map((x, k) => (W[k] * x) / norms[k]))
  const ideal = benefit.map((b, k) => (b ? Math.max : Math.min)(...v.map(r => r[k])))
  const anti = benefit.map((b, k) => (b ? Math.min : Math.max)(...v.map(r => r[k])))
  return v.map(r => {
    const dp = Math.sqrt(sum(r.map((x, k) => (x - ideal[k]) ** 2)))
    const dm = Math.sqrt(sum(r.map((x, k) => (x - anti[k]) ** 2)))
    return { dp, dm, c: dp + dm === 0 ? 0.5 : dm / (dp + dm) }
  })
}
/** AHP weights by power iteration, with Saaty consistency ratio. */
export function ahp(A: number[][]) {
  const n = A.length; let w = Array(n).fill(1 / n)
  for (let i = 0; i < 100; i++) w = normWeights(A.map(r => sum(r.map((a, k) => a * w[k]))))
  const Aw = A.map(r => sum(r.map((a, k) => a * w[k])))
  const lmax = mean(Aw.map((x, i) => x / w[i])); const RI = [0, 0, 0, 0.58, 0.9, 1.12, 1.24, 1.32][n] ?? 1.4
  const ci = (lmax - n) / (n - 1); return { w, lmax, ci, cr: RI ? ci / RI : 0 }
}
export function triangular(u: number, a: number, c: number, b: number) {
  if (b === a) return a
  const f = (c - a) / (b - a)
  return u < f ? a + Math.sqrt(u * (b - a) * (c - a)) : b - Math.sqrt((1 - u) * (b - a) * (b - c))
}
export const quantile = (sorted: number[], q: number) => {
  const i = (sorted.length - 1) * q, lo = Math.floor(i), hi = Math.ceil(i)
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (i - lo)
}
/** Moran's I on a rook-contiguity grid, row-standardized weights. */
export function moran(grid: number[][]) {
  const R = grid.length, C = grid[0].length, flat = grid.flat(), m = mean(flat)
  let numr = 0, W = 0
  for (let i = 0; i < R; i++) for (let j = 0; j < C; j++) {
    const nb = [[i - 1, j], [i + 1, j], [i, j - 1], [i, j + 1]].filter(([a, b]) => a >= 0 && b >= 0 && a < R && b < C)
    for (const [a, b] of nb) { numr += (grid[i][j] - m) * (grid[a][b] - m) / nb.length; W += 1 / nb.length }
  }
  const den = sum(flat.map(x => (x - m) ** 2)); return den === 0 ? 0 : (flat.length / W) * (numr / den)
}
export interface Pt { x: number; y: number }
export const dist = (a: Pt, b: Pt) => Math.hypot(a.x - b.x, a.y - b.y)
/** Ripley's K, no edge correction (teaching use only). */
export function ripleyK(p: Pt[], d: number, area: number) {
  let c = 0
  for (let i = 0; i < p.length; i++) for (let j = 0; j < p.length; j++) if (i !== j && dist(p[i], p[j]) <= d) c++
  return (area / p.length ** 2) * c
}
export function combos(n: number, p: number): number[][] {
  const out: number[][] = []
  const go = (s: number, c: number[]) => { if (c.length === p) { out.push(c); return } for (let i = s; i < n; i++) go(i + 1, [...c, i]) }
  go(0, []); return out
}
export interface Demand extends Pt { w: number }
export function pMedian(dem: Demand[], sites: Pt[], p: number) {
  let best = { cost: Infinity, sites: [] as number[] }
  for (const c of combos(sites.length, p)) {
    const cost = sum(dem.map(d => d.w * Math.min(...c.map(j => dist(d, sites[j])))))
    if (cost < best.cost) best = { cost, sites: c }
  }
  return best
}
export function maxCover(dem: Demand[], sites: Pt[], p: number, radius: number) {
  let best = { cover: -1, sites: [] as number[] }
  for (const c of combos(sites.length, p)) {
    const cover = sum(dem.filter(d => c.some(j => dist(d, sites[j]) <= radius)).map(d => d.w))
    if (cover > best.cover) best = { cover, sites: c }
  }
  return best
}
export function ols(p: Pt[]) {
  const mx = mean(p.map(a => a.x)), my = mean(p.map(a => a.y))
  const b = sum(p.map(a => (a.x - mx) * (a.y - my))) / sum(p.map(a => (a.x - mx) ** 2)), a0 = my - b * mx
  const r2 = 1 - sum(p.map(a => (a.y - a0 - b * a.x) ** 2)) / sum(p.map(a => (a.y - my) ** 2))
  return { a: a0, b, r2 }
}
