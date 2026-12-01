import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Ev, EVS, type EvidenceKind } from '../components/kit'
import { nextStop, useProgress } from '../lib/progress.ts'

const ROWS: [string, string, string, string, string][] = [
  ['American Community Survey', 'U.S. Census Bureau', 'Free key now required for the official API. Keyless: Census Reporter or Summary File.', 'National, down to block groups', 'https://www.census.gov/programs-surveys/acs'],
  ['TIGERweb and boundary files', 'U.S. Census Bureau', 'No key', 'National', 'https://tigerweb.geo.census.gov'],
  ['Census Geocoder', 'U.S. Census Bureau', 'No key', 'U.S. addresses', 'https://geocoding.geo.census.gov'],
  ['County Business Patterns', 'U.S. Census Bureau', 'Key for the API, none for file download', 'National, county and ZIP', 'https://www.census.gov/programs-surveys/cbp.html'],
  ['LEHD LODES', 'U.S. Census Bureau', 'No key, file download', 'Most states, by block', 'https://lehd.ces.census.gov/data/'],
  ['OpenStreetMap via Overpass', 'OSM contributors', 'No key, can be busy', 'Worldwide, volunteer coverage', 'https://www.openstreetmap.org'],
  ['Valhalla and OSRM demo servers', 'FOSSGIS and Project OSRM', 'No key, light use only', 'Worldwide', 'https://valhalla.openstreetmap.de'],
  ['National Flood Hazard Layer', 'FEMA', 'No key', 'Mapped U.S. communities', 'https://msc.fema.gov'],
  ['BLS Public Data API', 'Bureau of Labor Statistics', 'No key at low daily limits', 'National, state, county series', 'https://www.bls.gov/developers/'],
  ['BEA and FRED APIs', 'BEA and St. Louis Fed', 'Free key required', 'National and regional', 'https://fred.stlouisfed.org/docs/api/fred/'],
  ['Transit schedules (GTFS)', 'Transit agencies', 'Usually open download', 'Agency service areas', 'https://mobilitydatabase.org'],
  ['Property listings', 'Brokers and listing sites', 'Read normally, no scraping', 'Uneven, changes daily', 'https://www.loopnet.com'],
]

export function DataPage() {
  const p = useProgress()
  useEffect(() => { document.title = 'Data and Evidence | PLACE LAB' }, [])
  return <div className="wrap page"><p><Link className="quiet" to={nextStop(p)}>Return to your journey</Link></p><h1>Data and Evidence</h1><p className="lead">Where the numbers come from, what it takes to reach them, and the habits that keep your research honest.</p>
    <section><h2>Sources your Codex prompts can use</h2><p>Most of these were checked in December 2026. Services change, so each prompt tells Codex to check current documentation first.</p><div className="tablewrap"><table><thead><tr><th>Source</th><th>Publisher</th><th>Access</th><th>Coverage</th></tr></thead><tbody>{ROWS.map(([a, b, c, d, u]) => <tr key={a}><th><a href={u} target="_blank" rel="noreferrer">{a}</a></th><td>{b}</td><td>{c}</td><td>{d}</td></tr>)}</tbody></table></div></section>
    <section className="evi"><h2>Know what kind of number you are looking at</h2><p>Every chart here, and every chart you make, carries one of six labels.</p><dl>{(Object.keys(EVS) as EvidenceKind[]).map(k => <div key={k}><dt><Ev k={k} /></dt><dd>{EVS[k]}</dd></div>)}</dl></section>
    <section><h2>Four habits</h2><div className="habits"><div><h3>Label every number</h3><p>Observed, reported, proxy, assumption, model, or simulated. If you cannot decide, it is probably an assumption.</p></div><div><h3>Keep the date</h3><p>Every estimate describes a period. ACS 2020–2024 is a five-year average and not a snapshot of today.</p></div><div><h3>Respect the margin of error</h3><p>If two areas differ by less than their combined uncertainty, they are not clearly different.</p></div><div><h3>Say what is missing</h3><p>A blank that is explained is worth more than a number that is invented.</p></div></div></section>
    <section><h2>Data bundled with this website</h2><p>The demographic demonstrations use ACS 2020–2024 five-year estimates for the Greater Bridgeport and Western Connecticut planning regions, with 2024 Census cartographic boundaries simplified for display. Connecticut replaced counties with planning regions in ACS products from 2022 on, so these regions stand in for most of the former Fairfield County. All other demonstrations use invented data and say so.</p></section>
    <section><h2>Privacy</h2><p>This site has no accounts, uploads, analytics, or AI service. Your progress and workspace folder path are stored only in your browser. The path is added to prompts on your own device and is never sent anywhere. Map tiles load from OpenStreetMap when you scroll to the live map in Mission 04, and that provider receives a normal web request.</p></section>
    <section><h2>Explore the real world</h2><div className="links"><a href="https://www.google.com/maps" target="_blank" rel="noreferrer">Google Maps</a><a href="https://earth.google.com/web/" target="_blank" rel="noreferrer">Google Earth</a><a href="https://www.openstreetmap.org" target="_blank" rel="noreferrer">OpenStreetMap</a><a href="https://apps.nationalmap.gov/viewer/" target="_blank" rel="noreferrer">USGS National Map</a><a href="https://onthemap.ces.census.gov" target="_blank" rel="noreferrer">Census OnTheMap</a><a href="https://data.census.gov" target="_blank" rel="noreferrer">data.census.gov</a></div></section></div>
}
