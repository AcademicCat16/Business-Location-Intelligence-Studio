import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Route18 } from '../components/Route18'
import { MISSIONS } from '../content/index.ts'
import { resetProgress, useProgress } from '../lib/progress.ts'

export function Expedition() {
  const p = useProgress(); const done = MISSIONS.filter(m => p[m.prompt.id]).length; const next = MISSIONS.find(m => !p[m.prompt.id])
  useEffect(() => { document.title = 'Full Expedition | PLACE LAB' }, [])
  return <div className="wrap page"><h1>Full Expedition</h1><p className="lead">Eighteen missions, from your first venture profile to a final recommendation. Go in order the first time, since later missions reuse earlier files.</p>
    <div className="prog">
      <div className="bar" role="progressbar" aria-valuemin={0} aria-valuemax={18} aria-valuenow={done} aria-label="Missions marked complete"><i style={{ width: `${(100 * done) / 18}%` }} /></div><span>{done} of 18 marked complete by you</span>
      {next ? <Link className="btn primary" to={`/mission/${next.n}`}>{done ? 'Continue' : 'Start'}: {next.title}</Link> : <span>All missions marked complete.</span>}
      {Object.keys(p).length > 0 && <button type="button" className="btn" onClick={() => confirm('Clear all your checkmarks on this device?') && resetProgress()}>Reset checkmarks</button>}
    </div>
    <Route18 /></div>
}
