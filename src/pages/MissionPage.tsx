import { lazy, Suspense, useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { CHAPTERS, MISSIONS, pad } from '../content/index.ts'
import { Terrain, Thumb } from '../components/art'
import { Tex } from '../components/kit'
import { PromptBox } from '../components/PromptBox'
import { toggle, useProgress } from '../lib/progress.ts'
import { RECIPE_LABELS } from '../lib/prompt.ts'

const L = (f: () => Promise<any>, k: string) => lazy(() => f().then(m => ({ default: m[k] })))
const c1 = () => import('../demos/ch1'), c2 = () => import('../demos/ch2'), c3 = () => import('../demos/ch3'), c4 = () => import('../demos/ch4')
const DEMOS: Record<string, React.LazyExoticComponent<any>> = {
  flow: L(c1, 'Flow'), selector: L(c1, 'Selector'), markets: L(c1, 'Markets'), lq: L(c1, 'LQ'), above: L(c1, 'Above'),
  demog: L(c2, 'Demog'), competitors: L(c2, 'Competitors'), opportunity: L(c2, 'Opportunity'), tradearea: L(c2, 'TradeArea'), traffic: L(c2, 'Traffic'),
  huff: L(c3, 'Huff'), lease: L(c3, 'Lease'), occupancy: L(c3, 'Occupancy'), breakeven: L(c3, 'BreakEven'), ranking: L(c3, 'Ranking'),
  risk: L(c4, 'Risk'), stress: L(c4, 'Stress'), decision: L(c4, 'Decision'),
}

export function DoneBox({ id, word }: { id: string; word: string }) {
  const p = useProgress()
  return <div className="done"><label><input type="checkbox" checked={!!p[id]} onChange={() => toggle(id)} /><span>I finished this {word}</span></label><small>This is your own checkmark, saved only in this browser. It does not check your research.</small></div>
}

export function MissionPage() {
  const { n } = useParams(); const m = MISSIONS.find(x => String(x.n) === n || pad(x.n) === n); const p = useProgress()
  useEffect(() => { if (m) document.title = `Mission ${pad(m.n)}: ${m.title} | PLACE LAB` }, [m])
  if (!m) return <div className="wrap page"><h1>No such mission</h1><p>Missions run from 00 to 17. <Link to="/expedition">See the list</Link>.</p></div>
  const ch = CHAPTERS[m.ch - 1]; const Demo = DEMOS[m.demo]; const prev = MISSIONS[m.n - 1], next = MISSIONS[m.n + 1]
  const core = m.eqs.filter(e => e.kind !== 'Advanced option'), adv = m.eqs.filter(e => e.kind === 'Advanced option')
  const E = (e: typeof m.eqs[0]) => <div className="eq" key={e.name}><div className="eq-h"><strong>{e.name}</strong><span className={`kind ${e.kind === 'Teaching heuristic' ? 'heur' : ''}`}>{e.kind}</span></div><Tex tex={e.tex} block /><p>{e.say}</p></div>
  return <article className={`mission ${ch.color}`} key={m.n}>
    <header className="m-head"><Terrain seed={m.n + 1} w={1200} h={320} /><div className="wrap">
      <p className="crumb"><Link to="/expedition">Chapter {m.ch}: {ch.title}</Link></p>
      <h1><span>{pad(m.n)}</span>{m.title}</h1><p className="lead">{m.hook}</p>
      <div className="dots" role="navigation" aria-label={`Mission ${m.n + 1} of 18`}>{MISSIONS.map(x => <Link key={x.n} to={`/mission/${x.n}`} aria-label={`Mission ${pad(x.n)}: ${x.title}`} aria-current={x.n === m.n ? 'page' : undefined} title={`${pad(x.n)} ${x.title}`} className={`${x.n === m.n ? 'now' : ''} ${p[x.prompt.id] ? 'ok' : ''}`} />)}</div>
    </div></header>
    <div className="wrap m-body">
      <section className="split"><div><h2>The big idea</h2><p className="big-idea">{m.big}</p></div><div><h2>The science behind it</h2>{core.map(E)}{adv.length > 0 && <details className="adv"><summary>Advanced options ({adv.length})</summary><p className="hint">Worth recognizing. You do not need to derive or estimate these.</p>{adv.map(E)}</details>}<p className="hint">More in <Link to="/science">The Science Behind Location Intelligence</Link>.</p></div></section>
      <section className="demo"><h2>See it in action</h2><h3>{m.demoTitle}</h3><p className="ask">{m.demoAsk}</p><div className="demo-c"><Suspense fallback={<p className="loading">Loading the demonstration</p>}><Demo /></Suspense></div></section>
      <section><h2>Your research mission</h2><p className="lead2">{m.research}</p>{m.prompt.recipes.length > 0 && <div className="chips"><strong>Real-world sources:</strong>{m.prompt.recipes.map(r => <span key={r}>{RECIPE_LABELS[r]}</span>)}</div>}</section>
      <section><h2>Codex mission prompt</h2><PromptBox spec={m.prompt} /></section>
      <section><h2>What you will create</h2><div className="thumbs">{m.creates.map(c => <Thumb key={c.label} t={c.t} label={c.label} />)}</div><p className="hint">These are sketches. Your versions use your venture’s data, with each visual saved as an interactive page and a Word-ready image.</p></section>
      <section><h2>Mission completion</h2><DoneBox id={m.prompt.id} word="mission" /></section>
      <nav className="pn" aria-label="Previous and next mission">{prev ? <Link to={`/mission/${prev.n}`}><small>Previous</small>{pad(prev.n)} {prev.title}</Link> : <span />}{next ? <Link to={`/mission/${next.n}`} className="nx"><small>Next</small>{pad(next.n)} {next.title}</Link> : <Link to="/expedition" className="nx"><small>Finished</small>Back to all missions</Link>}</nav>
    </div></article>
}
