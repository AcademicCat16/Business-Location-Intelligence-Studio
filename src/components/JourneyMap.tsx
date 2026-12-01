import { Link } from 'react-router-dom'
import { CHAPTERS, MISSIONS, pad } from '../content/index.ts'
import { countDone, isDone, resetProgress, useProgress } from '../lib/progress.ts'
import { setWorkspace, useWorkspace } from '../lib/workspace.ts'

export function JourneyMap({ current }: { current: number | null }) {
  const p = useProgress(), ws = useWorkspace()
  return <div className="jmap" id="journey-map"><div className="wrap">
    <div className="jmap-g">{CHAPTERS.map(c => <section key={c.n} className={c.color} aria-label={`Chapter ${c.n}: ${c.title}`}>
      <h2><small>Chapter {c.n}</small>{c.title}</h2>
      <ol>{MISSIONS.filter(m => m.ch === c.n).map(m => <li key={m.n}><Link to={`/mission/${m.n}`} aria-current={m.n === current ? 'page' : undefined}><i className={isDone(p, m.n) ? 'ok' : ''} aria-hidden="true">{isDone(p, m.n) ? '✓' : pad(m.n)}</i><span>{m.title}{isDone(p, m.n) && <span className="sr"> (marked complete)</span>}</span></Link></li>)}</ol>
    </section>)}</div>
    {(countDone(p) > 0 || ws) && <p className="jmap-f"><button type="button" className="quiet" onClick={() => { if (confirm('Clear your progress and workspace folder on this device?')) { resetProgress(); setWorkspace(null) } }}>Clear my progress and folder</button></p>}
  </div></div>
}
