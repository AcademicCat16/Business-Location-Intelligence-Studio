import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { EXPRESS, MISSIONS, pad } from '../content/index.ts'
import { Terrain, Thumb } from '../components/art'
import { PromptBox } from '../components/PromptBox'
import { useProgress } from '../lib/progress.ts'
import { RECIPE_LABELS } from '../lib/prompt.ts'
import { DoneBox } from './MissionPage'

export function ExpressPage() {
  const p = useProgress(); const done = EXPRESS.filter(e => p[e.prompt.id]).length; const next = EXPRESS.find(e => !p[e.prompt.id])
  useEffect(() => { document.title = 'Express Journey | PLACE LAB' }, [])
  return <div className="wrap page"><h1>Express Journey</h1><p className="lead">Seven checkpoints for a class session. Paste each prompt into the same Codex project, in order. Every prompt is complete on its own, so you never need the 18 individual prompts first.</p>
    <div className="prog"><div className="bar" role="progressbar" aria-valuemin={0} aria-valuemax={7} aria-valuenow={done} aria-label="Checkpoints marked complete"><i style={{ width: `${(100 * done) / 7}%` }} /></div><span>{done} of 7 marked complete by you</span>{next && <Link className="btn primary" to={`/express/${next.n}`}>{done ? 'Continue with' : 'Start'} checkpoint {next.n}</Link>}</div>
    <ol className="stops">{EXPRESS.map(e => <li key={e.n} className={p[e.prompt.id] ? 'done' : ''}><Link to={`/express/${e.n}`}><i>{p[e.prompt.id] ? '✓' : e.n}</i><div><h2>{e.title}</h2><p>{e.hook}</p><small>Combines {e.covers.map(c => `Mission ${pad(c)}`).join(', ')}</small></div></Link></li>)}</ol>
    <section className="resume"><h2>If class ends before you finish</h2><p>Research time varies with data services and your computer. Your project folder holds everything, so nothing is lost.</p><ol><li>Let Codex finish writing files. If it is still working, ask it to save partial results and update PROJECT_STATE.md.</li><li>Later, open Codex in the folder that contains Business_Location_Intelligence_Project.</li><li>Paste the same checkpoint prompt again. It reads the saved state and continues.</li><li>If several checkpoints are missing, Checkpoint 7 still works and marks the missing sections honestly.</li></ol></section></div>
}

export function ExpressCheckpoint() {
  const { n } = useParams(); const e = EXPRESS.find(x => String(x.n) === n)
  useEffect(() => { if (e) document.title = `Checkpoint ${e.n}: ${e.title} | PLACE LAB` }, [e])
  if (!e) return <div className="wrap page"><h1>No such checkpoint</h1><p><Link to="/express">See the seven checkpoints</Link>.</p></div>
  const next = EXPRESS[e.n], prev = EXPRESS[e.n - 2]
  return <article className="mission butter" key={e.n}>
    <header className="m-head"><Terrain seed={e.n + 60} w={1200} h={320} /><div className="wrap"><p className="crumb"><Link to="/express">Express Journey, checkpoint {e.n} of 7</Link></p><h1><span>{e.n}</span>{e.title}</h1><p className="lead">{e.hook}</p></div></header>
    <div className="wrap m-body">
      <section><h2>Warm up with the lessons</h2><p>Open any lesson for the idea and the interactive model. Then come back for the combined prompt.</p><div className="lessons">{e.covers.map(c => <Link key={c} to={`/mission/${c}`}><b>{pad(c)}</b>{MISSIONS[c].title}<small>{MISSIONS[c].demoTitle}</small></Link>)}</div></section>
      <section><h2>Codex checkpoint prompt</h2>{e.prompt.recipes.length > 0 && <div className="chips"><strong>Real-world sources:</strong>{e.prompt.recipes.map(r => <span key={r}>{RECIPE_LABELS[r]}</span>)}</div>}<PromptBox spec={e.prompt} /></section>
      <section><h2>What you will create</h2><div className="thumbs">{e.creates.map(c => <Thumb key={c.label} t={c.t} label={c.label} />)}</div><DoneBox id={e.prompt.id} word="checkpoint" /></section>
      <nav className="pn" aria-label="Previous and next checkpoint">{prev ? <Link to={`/express/${prev.n}`}><small>Previous</small>{prev.n}. {prev.title}</Link> : <span />}{next ? <Link className="nx" to={`/express/${next.n}`}><small>Next</small>{next.n}. {next.title}</Link> : <Link className="nx" to="/express"><small>Finished</small>Back to the journey</Link>}</nav>
    </div></article>
}
