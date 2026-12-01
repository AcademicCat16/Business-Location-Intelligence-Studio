import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { MODELS, type Group } from '../content/gallery.ts'
import { ModelCard } from '../components/ModelCard'
import { nextStop, useProgress } from '../lib/progress.ts'

const GROUPS: Group[] = ['Concentration and pull', 'Statistics for places', 'Choosing among options', 'Placing facilities', 'Money and uncertainty']

export function Science() {
  const [g, setG] = useState<Group | 'All'>('All'); const p = useProgress()
  useEffect(() => { document.title = 'The Science Behind Location Intelligence | PLACE LAB' }, [])
  return <div className="wrap page science"><p><Link className="quiet" to={nextStop(p)}>Return to your journey</Link></p><h1>The Science Behind Location Intelligence</h1><p className="lead">Marketing decisions about place draw on geography, statistics, economics, and operations research. Here are 21 ideas that professionals use. No venture needs all of them.</p>
    <p className="aside">Two formulas in the missions are classroom heuristics and are not listed here: the simplified location utility (Mission 01) and the Exploratory Opportunity Index (Mission 07). Demonstrations below use invented data.</p>
    <div className="toggles" role="group" aria-label="Filter models">{(['All', ...GROUPS] as const).map(x => <button key={x} type="button" aria-pressed={x === g} onClick={() => setG(x)}>{x}</button>)}</div>
    {GROUPS.filter(x => g === 'All' || g === x).map(x => {
      const all = MODELS.filter(m => m.group === x), half = all.filter(m => !m.demo), solo = half.length % 2 ? half[half.length - 1] : null
      return <section key={x}><h2>{x}</h2><div className="models">{all.map(m => <ModelCard key={m.id} m={m} solo={m === solo} />)}</div></section>
    })}</div>
}
