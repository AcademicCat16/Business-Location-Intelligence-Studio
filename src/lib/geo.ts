import tractsRaw from '../data/ct_tracts.json'
import townsRaw from '../data/ct_towns.json'
import refRaw from '../data/reference.json'

export interface Area { id: string; name: string; region: string; pop: number; popMoe: number; inc: number | null; incMoe: number | null; a18_24: number; a25_34: number; a35_54: number; a65: number; u18: number; ba: number; ed25: number; noveh: number; hh: number; km2: number; dens: number }
export interface Feat { p: Area; rings: number[][][]; c: [number, number] }
const K = Math.cos((41.25 * Math.PI) / 180)
const bb = { x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity }
function prep(raw: any): Feat[] {
  return raw.features.map((f: any) => {
    const polys: number[][][][] = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates
    const rings = polys.flat().map(r => r.map(([x, y]) => [x * K, -y]))
    for (const r of rings) for (const [x, y] of r) { bb.x0 = Math.min(bb.x0, x); bb.x1 = Math.max(bb.x1, x); bb.y0 = Math.min(bb.y0, y); bb.y1 = Math.max(bb.y1, y) }
    const big = [...rings].sort((a, b) => b.length - a.length)[0]
    let A = 0, cx = 0, cy = 0
    for (let i = 0; i < big.length - 1; i++) { const k = big[i][0] * big[i + 1][1] - big[i + 1][0] * big[i][1]; A += k; cx += (big[i][0] + big[i + 1][0]) * k; cy += (big[i][1] + big[i + 1][1]) * k }
    return { p: f.properties as Area, rings, c: [cx / (3 * A), cy / (3 * A)] as [number, number] }
  })
}
export const TRACTS = prep(tractsRaw).filter(f => f.p.pop > 0)
export const TOWNS = prep(townsRaw).sort((a, b) => a.p.name.localeCompare(b.p.name))
export const REF = refRaw as unknown as Record<'CT' | 'US', Area>
export const BB = bb
export const ASPECT = (bb.x1 - bb.x0) / (bb.y1 - bb.y0)
export function fit(w: number, h: number, pad = 8) {
  const s = Math.min((w - 2 * pad) / (bb.x1 - bb.x0), (h - 2 * pad) / (bb.y1 - bb.y0))
  const ox = (w - s * (bb.x1 - bb.x0)) / 2, oy = (h - s * (bb.y1 - bb.y0)) / 2
  return (p: number[]) => [ox + (p[0] - bb.x0) * s, oy + (p[1] - bb.y0) * s]
}
export const pathOf = (f: Feat, P: (p: number[]) => number[]) => f.rings.map(r => 'M' + r.map(q => P(q).map(n => n.toFixed(1)).join(',')).join('L') + 'Z').join('')
export const SRC = 'ACS 2020–2024 5-year estimates via Census Reporter; boundaries: Census 2024 cartographic files. Greater Bridgeport and Western Connecticut planning regions.'
