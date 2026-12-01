import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Route, Routes, useLocation } from 'react-router-dom'
import { Logo } from './components/art'
import { TipHost } from './components/kit'
import { Home } from './pages/Home'
import { MissionPage } from './pages/MissionPage'
import { ExpressCheckpoint, ExpressPage } from './pages/Express'
import { Expedition } from './pages/Expedition'
import { Science } from './pages/Science'
import { DataPage } from './pages/Data'

export function App() {
  const loc = useLocation(); const main = useRef<HTMLElement>(null); const [menu, setMenu] = useState(false); const first = useRef(true)
  useEffect(() => { setMenu(false); if (first.current) { first.current = false; return } window.scrollTo({ top: 0, behavior: 'instant' }); main.current?.focus({ preventScroll: true }) }, [loc.pathname])
  return <>
    <a className="skip" href="#main" onClick={e => { e.preventDefault(); main.current?.focus() }}>Skip to content</a>
    <header className="top">
      <Link to="/" className="brand"><Logo /><span>PLACE LAB<small>Business Location Intelligence Studio</small></span></Link>
      <button className="burger" type="button" aria-expanded={menu} aria-controls="nav" onClick={() => setMenu(!menu)}>Menu</button>
      <nav id="nav" className={menu ? 'open' : ''} aria-label="Main"><NavLink to="/express">Express Journey</NavLink><NavLink to="/expedition">Full Expedition</NavLink><NavLink to="/science">The Science</NavLink><NavLink to="/data">Data and Evidence</NavLink></nav>
    </header>
    <main id="main" ref={main} tabIndex={-1}>
      <Routes>
        <Route path="/" element={<Home />} /><Route path="/express" element={<ExpressPage />} /><Route path="/express/:n" element={<ExpressCheckpoint />} /><Route path="/expedition" element={<Expedition />} /><Route path="/mission/:n" element={<MissionPage />} /><Route path="/science" element={<Science />} /><Route path="/data" element={<DataPage />} />
        <Route path="*" element={<div className="wrap page"><h1>That page is off the map</h1><p>Try the <Link to="/">home page</Link> or the <Link to="/expedition">mission list</Link>.</p></div>} />
      </Routes>
    </main>
    <footer className="foot"><div className="wrap">
      <div><Logo /><p><strong>PLACE LAB</strong><br />MKTG 1101, Principles of Marketing</p></div>
      <p>This site teaches and provides prompts. Your research runs in your own Codex environment and stays on your computer. Only your mission checkmarks are saved here, in this browser.</p>
      <p>Maps © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap contributors</a>. Demographics: U.S. Census Bureau, ACS, via <a href="https://censusreporter.org" target="_blank" rel="noreferrer">Census Reporter</a>. Not endorsed or certified by the Census Bureau.</p>
    </div></footer>
    <TipHost />
  </>
}
