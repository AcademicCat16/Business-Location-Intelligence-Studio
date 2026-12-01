import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { MODELS, type Group } from '../content/gallery.ts'
import { Tex } from '../components/kit'
import { MINIS } from '../demos/minis'
import { pad } from '../content/index.ts'

const GROUPS: Group[] = ['Concentration and pull', 'Statistics for places', 'Choosing among options', 'Placing facilities', 'Money and uncertainty']

export function Science() {
  const [g, setG] = useState<Group | 'All'>('All')
  useEffect(() => { document.title = 'The Science Behind Location Intelligence | PLACE LAB' }, [])
  return <div className="wrap page science"><h1>The Science Behind Location Intelligence</h1><p className="lead">Marketing decisions about place draw on geography, statistics, economics, and operations research. Here are 21 ideas that professionals use. No venture needs all of them.</p>
    <p className="aside">Two formulas in the missions are classroom heuristics and are not listed here: the simplified location utility (Mission 01) and the Exploratory Opportunity Index (Mission 07). Demonstrations below use invented data.</p>
    <div className="toggles" role="group" aria-label="Filter models">{(['All', ...GROUPS] as const).map(x => <button key={x} type="button" aria-pressed={x === g} onClick={() => setG(x)}>{x}</button>)}</div>
    {GROUPS.filter(x => g === 'All' || g === x).map(x => <section key={x}><h2>{x}</h2><div className="models">{MODELS.filter(m => m.group === x).map((m, _, all) => {
      const half = all.filter(q => !q.demo); const solo = half.length % 2 === 1 && half[half.length - 1] === m
      const D = m.demo ? MINIS[m.demo] : null
      return <article key={m.id} id={m.id} className={D ? 'wide' : solo ? 'solo' : ''}><div><div className="eq-h"><h3>{m.name}</h3><span className="kind">{m.kind}</span></div>{m.tex.map(t => <Tex key={t} tex={t} block />)}<p>{m.helps}</p><p className="hint"><b>Caution.</b> {m.note}</p><p className="ref"><a href={m.url} target="_blank" rel="noreferrer">{m.ref}</a>{m.mission !== undefined && <> Used with <Link to={`/mission/${m.mission}`}>Mission {pad(m.mission)}</Link>.</>}</p></div>{D && <div className="mini"><D /></div>}</article>
    })}</div></section>)}</div>
}
