import { Link } from 'react-router-dom'
import { CHAPTERS, MISSIONS, pad } from '../content/index.ts'
import { useProgress } from '../lib/progress.ts'
import { Terrain } from './art'

export function Route18() {
  const p = useProgress()
  return <div className="chapters">{CHAPTERS.map(c => <article key={c.n} className={`chap ${c.color}`}>
    <div className="chap-h"><Terrain seed={c.n * 31} /><span>Chapter {c.n}</span><h3>{c.title}</h3><p>{c.blurb}</p></div>
    <ol>{MISSIONS.filter(m => m.ch === c.n).map(m => <li key={m.n} className={p[m.prompt.id] ? 'done' : ''}><Link to={`/mission/${m.n}`}><i>{p[m.prompt.id] ? '✓' : pad(m.n)}</i><span>{m.title}</span></Link></li>)}</ol>
  </article>)}</div>
}
