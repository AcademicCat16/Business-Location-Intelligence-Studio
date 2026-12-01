import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { IsoCity } from '../components/IsoCity'
import { Terrain } from '../components/art'
import { CHAPTERS, MISSIONS, pad } from '../content/index.ts'
import { countDone, isDone, nextStop, useProgress } from '../lib/progress.ts'

const STEPS = [['Learn', 'One short idea from marketing.'], ['Explore', 'A live model you can push around.'], ['Investigate with Codex', 'Copy one prompt and research your own venture.'], ['Continue', 'Move on when you are ready.']]

export function Home() {
  const p = useProgress(); const n = countDone(p)
  useEffect(() => { document.title = 'PLACE LAB: Business Location Intelligence Studio' }, [])
  return <>
    <section className="hero"><div className="wrap">
      <div className="hero-t"><h1>The world is your marketplace.</h1><p>Discover where your venture belongs through geographic exploration, real-world data, and the science of business location.</p>
        <div className="cta"><Link className="btn primary big" to={nextStop(p)}>{n ? 'Continue Your Journey' : 'Start Your Journey'}</Link>{n > 0 && <span className="cta-n">{n} of 18 missions completed</span>}</div></div>
      <IsoCity />
    </div></section>
    <section className="wrap steps" aria-label="How every mission works"><p className="lead">One journey, 18 short missions. Each mission works the same way, and the last one creates the location report for your Venture Workspace.</p><ol>{STEPS.map(([t, d]) => <li key={t}><strong>{t}</strong><span>{d}</span></li>)}</ol></section>
    <section className="wrap over"><h2>Your journey in four chapters</h2><div className="chapters">{CHAPTERS.map(c => {
      const ms = MISSIONS.filter(m => m.ch === c.n), d = ms.filter(m => isDone(p, m.n)).length
      return <article key={c.n} className={`chap ${c.color}`}><div className="chap-h"><Terrain seed={c.n * 31} /><span>Chapter {c.n}</span><h3>{c.title}</h3><p>{c.blurb}</p></div>
        <ol>{ms.map(m => <li key={m.n} className={isDone(p, m.n) ? 'done' : ''}><i aria-hidden="true">{isDone(p, m.n) ? '✓' : pad(m.n)}</i><span>{m.title}</span></li>)}</ol>{d > 0 && <p className="chap-n">{d} of {ms.length} completed</p>}</article>
    })}</div></section>
  </>
}
