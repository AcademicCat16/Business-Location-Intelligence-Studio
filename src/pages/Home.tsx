import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { IsoCity } from '../components/IsoCity'
import { Route18 } from '../components/Route18'
import { EXPRESS } from '../content/index.ts'

const STEPS = [['Learn', 'One short idea from marketing.'], ['Visualize', 'A live model you can push around.'], ['Copy prompt', 'A complete brief for Codex.'], ['Investigate', 'Codex gathers real public data.'], ['Discover', 'You interpret and decide.']]
const EVS = [['observed', 'Measured in the real world'], ['reported', 'Published by someone, such as a listing'], ['proxy', 'A stand-in for something not measured'], ['assumption', 'A value you chose'], ['model', 'The output of a formula'], ['simulated', 'A hypothetical scenario']]

export function Home() {
  useEffect(() => { document.title = 'PLACE LAB: Business Location Intelligence Studio' }, [])
  return <>
    <section className="hero"><div className="wrap">
      <div className="hero-t"><h1>The world is your marketplace.</h1><p>Discover where your venture belongs through geographic exploration, real-world data, and the science of business location.</p><div className="cta"><Link className="btn primary big" to="/express">Start the Express Journey</Link><Link className="btn big" to="/expedition">See all 18 missions</Link></div></div>
      <IsoCity />
    </div></section>
    <section className="wrap steps" aria-label="How every mission works"><ol>{STEPS.map(([t, d]) => <li key={t}><strong>{t}</strong><span>{d}</span></li>)}</ol></section>
    <section className="wrap paths"><h2>Choose your route</h2><div className="paths-g">
      <Link to="/express" className="path-a"><span className="tag">Recommended for class</span><h3>Express Journey</h3><p>Seven checkpoints combine the missions into one guided research session. If time runs out, your saved project lets you continue later.</p><ol>{EXPRESS.map(e => <li key={e.n}>{e.title}</li>)}</ol><b>Begin checkpoint 1</b></Link>
      <Link to="/expedition" className="path-b"><h3>Full Expedition</h3><p>Complete all 18 missions one at a time for deeper exploration, independent study, or an extended assignment.</p><svg viewBox="0 0 260 120" aria-hidden="true"><path d="M8,100C40,20 80,110 120,60S190,10 252,30" fill="none" stroke="#fffdf7" strokeWidth={10} strokeLinecap="round" /><path d="M8,100C40,20 80,110 120,60S190,10 252,30" fill="none" stroke="#8b6bd0" strokeWidth={2.5} strokeDasharray="2 9" strokeLinecap="round" /></svg><b>Open the map</b></Link>
    </div></section>
    <section className="wrap"><h2>Four chapters, eighteen missions</h2><Route18 /></section>
    <section className="wrap evi"><h2>Know what kind of number you are looking at</h2><p className="lead">Every chart here, and every chart you make, carries one of six labels.</p><dl>{EVS.map(([k, d]) => <div key={k}><dt><span className={`ev ev-${k}`}>{k}</span></dt><dd>{d}</dd></div>)}</dl></section>
  </>
}
