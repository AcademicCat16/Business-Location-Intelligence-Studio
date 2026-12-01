import { lazy, Suspense, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { CHAPTERS, MISSIONS, pad } from '../content/index.ts'
import { MODELS } from '../content/gallery.ts'
import { SYMBOLS } from '../content/symbols.ts'
import { Terrain, Thumb } from '../components/art'
import { Tex } from '../components/kit'
import { ModelCard } from '../components/ModelCard'
import { PromptBox } from '../components/PromptBox'
import { WorkspaceSetup } from '../components/WorkspaceSetup'
import { complete, countDone, nextStop, useProgress } from '../lib/progress.ts'
import { RECIPE_LABELS } from '../lib/prompt.ts'

const L = (f: () => Promise<any>, k: string) => lazy(() => f().then(m => ({ default: m[k] })))
const c1 = () => import('../demos/ch1'), c2 = () => import('../demos/ch2'), c3 = () => import('../demos/ch3'), c4 = () => import('../demos/ch4')
const DEMOS: Record<string, React.LazyExoticComponent<any>> = {
  flow: L(c1, 'Flow'), selector: L(c1, 'Selector'), markets: L(c1, 'Markets'), lq: L(c1, 'LQ'), above: L(c1, 'Above'),
  demog: L(c2, 'Demog'), competitors: L(c2, 'Competitors'), opportunity: L(c2, 'Opportunity'), tradearea: L(c2, 'TradeArea'), traffic: L(c2, 'Traffic'),
  huff: L(c3, 'Huff'), lease: L(c3, 'Lease'), occupancy: L(c3, 'Occupancy'), breakeven: L(c3, 'BreakEven'), ranking: L(c3, 'Ranking'),
  risk: L(c4, 'Risk'), stress: L(c4, 'Stress'), decision: L(c4, 'Decision'),
}

export function MissionPage() {
  const { n } = useParams(); const m = MISSIONS.find(x => String(x.n) === n || pad(x.n) === n); const p = useProgress(); const go = useNavigate()
  useEffect(() => { if (m) document.title = `Mission ${pad(m.n)}: ${m.title} | PLACE LAB` }, [m])
  if (!m) return <div className="wrap page"><h1>No such mission</h1><p>Missions run from 00 to 17. <Link to={nextStop(p)}>Return to your journey</Link></p></div>
  return <Body key={m.n} n={m.n} done={countDone(p)} next={() => { complete(m.n); go(m.n === 17 ? '/finish' : `/mission/${m.n + 1}`) }} />
}

function Body({ n, done, next }: { n: number; done: number; next: () => void }) {
  const m = MISSIONS[n], ch = CHAPTERS[m.ch - 1], Demo = DEMOS[m.demo], prev = MISSIONS[n - 1]
  const [math, setMath] = useState(false)
  const key = n === 10 ? 1 : 0, main = m.eqs[key], more = m.eqs.filter((_, i) => i !== key); // Mission 10 leads with Huff
  const models = MODELS.filter(x => x.mission === n)
  const E = (e: typeof main) => <div className="eq" key={e.name}><div className="eq-h"><strong>{e.name}</strong><span className={`kind ${e.kind === 'Teaching heuristic' ? 'heur' : ''}`}>{e.kind}</span></div><Tex tex={e.tex} block /><p>{e.say}</p></div>
  return <article className={`mission ${ch.color}`}>
    <header className="m-head"><Terrain seed={n + 1} w={1200} h={320} /><div className="wrap">
      <p className="crumb">Chapter {m.ch} of 4: {ch.title}</p>
      <h1><span>{pad(n)}</span>{m.title}</h1><p className="lead">{m.hook}</p>
      <div className="jprog"><span>Mission {pad(n)}, stop {n + 1} of 18</span><div className="bar" role="progressbar" aria-valuemin={0} aria-valuemax={18} aria-valuenow={done} aria-label="Missions completed"><i style={{ width: `${(100 * done) / 18}%` }} /></div><span>{done} completed</span></div>
    </div></header>
    <div className="wrap m-body">
      {n === 0 && <aside className="before" aria-labelledby="s0"><h2 id="s0">Before You Begin — Set Up Your Research Workspace</h2><p>Your personalized Location Intelligence Dashboard and research files will be created on your own computer. Choose a folder where you would like to save your project.</p><p>Create or select a dedicated folder for this activity, open that folder as your workspace in Codex, and paste its path here.</p><WorkspaceSetup /></aside>}
      <section aria-labelledby="s1"><h2 id="s1"><i>1</i>Learn</h2>
        <div className="split"><p className="big-idea">{m.big}</p>{E(main)}</div>
        <details className="adv" onToggle={e => setMath(e.currentTarget.open)}><summary>Explore the Mathematics</summary>
          <p className="hint">Optional depth. You do not need to derive or estimate these.</p>
          {SYMBOLS[n] && <dl className="sym">{SYMBOLS[n].map(([t, d]) => <div key={t}><dt><Tex tex={t} /></dt><dd>{d}</dd></div>)}</dl>}
          {more.length > 0 && <div className="more">{more.map(E)}</div>}
          {math && models.length > 0 && <><h3>Cautions, references, and small demonstrations</h3><div className="models">{models.map(x => <ModelCard key={x.id} m={x} inMission />)}</div></>}
        </details></section>
      <section className="demo" aria-labelledby="s2"><h2 id="s2"><i>2</i>Explore</h2><h3>{m.demoTitle}</h3><p className="ask">{m.demoAsk}</p><div className="demo-c"><Suspense fallback={<p className="loading">Loading the demonstration</p>}><Demo /></Suspense></div></section>
      <section aria-labelledby="s3"><h2 id="s3"><i>3</i>Investigate with Codex</h2><p className="lead2">{m.research}</p>
        <div className="thumbs" aria-label="What you will create">{m.creates.map(c => <Thumb key={c.label} t={c.t} label={c.label} />)}</div>
        <p className="hint">Sketches of what Codex will create from your venture’s data.{m.prompt.recipes.length > 0 && ` Possible sources: ${m.prompt.recipes.map(r => RECIPE_LABELS[r]).join(', ')}.`}</p>
        <PromptBox spec={m.prompt} setupAbove={n === 0} /></section>
      <section className="cont" aria-labelledby="s4"><h2 id="s4"><i>4</i>Continue</h2>
        <p>{n === 17 ? 'This is the end of your journey. When Codex has saved your report, finish here.' : `Next: ${MISSIONS[n + 1].title}`}</p>
        <div className="cont-b">{prev ? <Link className="quiet" to={`/mission/${prev.n}`}>Previous Mission</Link> : <span />}<button type="button" className="btn primary big" onClick={next}>{n === 17 ? 'Finish My Journey' : 'Complete & Continue'}</button></div>
        <p className="hint">Completion is your own mark, saved in this browser. It does not check your Codex results.</p></section>
    </div></article>
}
