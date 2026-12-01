import { Link } from 'react-router-dom'
import type { Model } from '../content/gallery.ts'
import { pad } from '../content/index.ts'
import { MINIS } from '../demos/minis'
import { Tex } from './kit'

/** One model from the mathematics gallery. Used on the gallery page and inside missions. */
export function ModelCard({ m, solo, inMission }: { m: Model; solo?: boolean; inMission?: boolean }) {
  const D = m.demo ? MINIS[m.demo] : null
  return <article id={inMission ? undefined : m.id} className={D ? 'wide' : solo ? 'solo' : ''}>
    <div><div className="eq-h"><h3>{m.name}</h3><span className="kind">{m.kind}</span></div>{m.tex.map(t => <Tex key={t} tex={t} block />)}<p>{m.helps}</p><p className="hint"><b>Caution.</b> {m.note}</p>
      <p className="ref"><a href={m.url} target="_blank" rel="noreferrer">{m.ref}</a>{!inMission && m.mission !== undefined && <> Used with <Link to={`/mission/${m.mission}`}>Mission {pad(m.mission)}</Link>.</>}</p></div>
    {D && <div className="mini"><D /></div>}
  </article>
}
