import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { Logo } from './components/art'
import { JourneyMap } from './components/JourneyMap'
import { TipHost } from './components/kit'
import { nextStop, useProgress } from './lib/progress.ts'
import { Home } from './pages/Home'
import { MissionPage } from './pages/MissionPage'
import { Finish } from './pages/Finish'
import { Science } from './pages/Science'
import { DataPage } from './pages/Data'

function NotFound() {
  const p = useProgress()
  return <div className="wrap page"><h1>That page is off the map</h1><p><Link to={nextStop(p)}>Return to your journey</Link></p></div>
}
export function App() {
  const loc = useLocation(); const main = useRef<HTMLElement>(null); const btn = useRef<HTMLButtonElement>(null); const [map, setMap] = useState(false); const first = useRef(true)
  const m = loc.pathname.match(/^\/mission\/(\d+)$/)
  useEffect(() => { setMap(false); if (first.current) { first.current = false; return } window.scrollTo({ top: 0, behavior: 'instant' }); main.current?.focus({ preventScroll: true }) }, [loc.pathname])
  useEffect(() => {
    if (!map) return
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') { setMap(false); btn.current?.focus() } }
    window.addEventListener('keydown', esc); return () => window.removeEventListener('keydown', esc)
  }, [map])
  return <>
    <a className="skip" href="#main" onClick={e => { e.preventDefault(); main.current?.focus() }}>Skip to content</a>
    <header className="top">
      <Link to="/" className="brand"><Logo /><span>PLACE LAB<small>Business Location Intelligence Studio</small></span></Link>
      <button ref={btn} className="mapbtn" type="button" aria-expanded={map} aria-controls="journey-map" onClick={() => setMap(!map)}>{map ? 'Close Journey Map' : 'View Journey Map'}</button>
      {map && <JourneyMap current={m ? +m[1] : null} />}
    </header>
    <main id="main" ref={main} tabIndex={-1}>
      <Routes>
        <Route path="/" element={<Home />} /><Route path="/mission/:n" element={<MissionPage />} /><Route path="/finish" element={<Finish />} /><Route path="/science" element={<Science />} /><Route path="/data" element={<DataPage />} />
        {/* Addresses from version 1.0 */}
        <Route path="/express/*" element={<Navigate to="/" replace />} /><Route path="/expedition" element={<Navigate to="/" replace />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </main>
    <footer className="foot"><div className="wrap">
      <div><Logo /><p><strong>PLACE LAB</strong><br />MKTG 1101, Principles of Marketing</p></div>
      <p>Your research runs in your own Codex environment and stays on your computer. Only your progress and folder path are saved, in this browser.<br /><Link to="/science">Mathematics gallery</Link> <span aria-hidden="true">·</span> <Link to="/data">Data and evidence</Link></p>
      <p>Maps © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap contributors</a>. Demographics: U.S. Census Bureau, ACS, via <a href="https://censusreporter.org" target="_blank" rel="noreferrer">Census Reporter</a>. Not endorsed or certified by the Census Bureau.</p>
    </div></footer>
    <TipHost />
  </>
}
