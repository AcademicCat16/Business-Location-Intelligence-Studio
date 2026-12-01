import { useEffect } from 'react'
import { IsoCity } from '../components/IsoCity'
import { rng } from '../lib/models'
import { countDone, isDone, useProgress } from '../lib/progress.ts'

const COL = ['#f2b285', '#8fbee3', '#92ceb2', '#c2acea', '#f3d36b']
const r = rng(17)
const BITS = Array.from({ length: 46 }, (_, i) => ({ left: 100 * r(), delay: 2.2 * r(), dur: 3.4 + 2.6 * r(), turn: Math.round(360 * r()), c: COL[i % 5], w: 8 + 7 * r() }))

export function Finish() {
  const p = useProgress(); const n = countDone(p); const ended = isDone(p, 17)
  useEffect(() => { document.title = 'Journey complete | PLACE LAB' }, [])
  if (!ended) return <div className="wrap page"><h1>You are almost there</h1><p className="lead">The celebration appears after you finish Mission 17. You have completed {n} of 18 missions so far.</p></div>
  return <section className="finish"><div className="confetti" aria-hidden="true">{BITS.map((b, i) => <i key={i} style={{ left: `${b.left}%`, background: b.c, width: b.w, height: b.w * 0.6, animationDelay: `${b.delay}s`, animationDuration: `${b.dur}s`, rotate: `${b.turn}deg` }} />)}</div>
    <div className="wrap"><h1>You found a home for your business.</h1><p className="lead">{n === 18 ? 'You completed all 18 missions.' : `You completed ${n} of 18 missions. Your report says which parts are unfinished.`}</p>
      <p className="finish-r">Add your Business Location Intelligence Report to your Venture Workspace.</p>
      <p className="hint">Find it in your project folder: <b>09_Final_Report/Business_Location_Intelligence_Report.docx</b></p>
      <IsoCity still /></div></section>
}
