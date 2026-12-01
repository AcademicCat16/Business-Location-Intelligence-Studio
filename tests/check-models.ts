import * as M from '../src/lib/models.ts'
let n = 0, bad = 0
const eq = (name: string, a: number, b: number, tol = 1e-6) => { n++; if (!(Math.abs(a - b) <= tol)) { bad++; console.error(`FAIL ${name}: ${a} vs ${b}`) } }
eq('LQ', M.lq(30, 100, 100, 1000), 3)
eq('HHI monopoly', M.hhi([5]), 10000)
eq('HHI four equal', M.hhi([1, 1, 1, 1]), 2500)
eq('Reilly equal towns', M.reilly(10, 5, 5), 5)
eq('Reilly 4:1', M.reilly(30, 40, 10), 20)
eq('decay half-life', M.decay(Math.log(2) / 0.1, 0.1), 0.5)
const h = M.huff([1000, 2000], [1, 2], 1, 2)
eq('Huff sums to one', M.sum(h), 1); eq('Huff value', h[0], 1000 / 1500)
eq('Huff equals logit', M.softmax([Math.log(1000) - 2 * Math.log(1), Math.log(2000) - 2 * Math.log(2)])[0], h[0])
eq('break-even', M.breakEven(6000, 8, 3)!, 1200)
n++; if (M.breakEven(6000, 3, 3) !== null) { bad++; console.error('FAIL no break-even') }
eq('profit capped', M.profit(2000, 8, 3, 6000, 1500), 1500)
eq('PV', M.presentValue(100, [110, 121], 0.1), 300)
eq('weighted cost direction', M.weighted([[1, 10], [0, 20]], [true, false], [1, 1])[0], 1)
const t = M.topsis([[1, 10], [0.5, 20]], [true, false], [1, 1])
eq('TOPSIS dominant', t[0].c, 1); eq('TOPSIS dominated', t[1].c, 0)
// Published-style check: three options, one criterion reduces to a linear position between worst and best.
eq('TOPSIS single criterion', M.topsis([[1], [2], [3]], [true], [1])[1].c, 0.5)
const a = M.ahp([[1, 2, 4], [0.5, 1, 2], [0.25, 0.5, 1]])
eq('AHP weights', a.w[0], 4 / 7, 1e-6); eq('AHP consistent', a.cr, 0, 1e-6)
eq('Moran checkerboard', M.moran([...Array(6)].map((_, i) => [...Array(6)].map((_, j) => (i + j) % 2))), -1, 1e-6)
n++; if (M.moran([...Array(6)].map(() => [0, 0, 0, 1, 1, 1])) < 0.5) { bad++; console.error('FAIL Moran clustered') }
eq('triangular median symmetric', M.triangular(0.5, 0, 5, 10), 5)
const r = M.rng(7); const draws = [...Array(20000)].map(() => M.triangular(r(), 0, 3, 9)); eq('triangular mean', M.mean(draws), 4, 0.06)
const r1 = M.rng(3), r2 = M.rng(3); eq('seed reproducible', r1(), r2())
const dem = [{ x: 0, y: 0, w: 1 }, { x: 10, y: 0, w: 1 }]; const sites = [{ x: 0, y: 0 }, { x: 10, y: 0 }, { x: 5, y: 0 }]
eq('p-median 2', M.pMedian(dem, sites, 2).cost, 0); eq('max cover', M.maxCover(dem, sites, 1, 5).cover, 2)
eq('OLS slope', M.ols([{ x: 0, y: 1 }, { x: 1, y: 3 }, { x: 2, y: 5 }]).b, 2)
console.log(`${n} model checks, ${bad} failures`); process.exit(bad ? 1 : 0)
