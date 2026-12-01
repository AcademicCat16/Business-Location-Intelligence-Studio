import { useEffect, useRef, useState } from 'react'
import 'leaflet/dist/leaflet.css'

/** OpenStreetMap basemap. Loads only when scrolled near, and explains itself if tiles fail. */
export function LiveMap({ center, zoom, label, height = 340 }: { center: [number, number]; zoom: number; label: string; height?: number }) {
  const el = useRef<HTMLDivElement>(null); const map = useRef<any>(null); const [bad, setBad] = useState(false); const [near, setNear] = useState(false)
  useEffect(() => {
    if (!el.current) return
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect() } }, { rootMargin: '200px' })
    io.observe(el.current); return () => io.disconnect()
  }, [])
  useEffect(() => {
    if (!near || !el.current) return
    let dead = false
    import('leaflet').then(({ default: L }) => {
      if (dead || !el.current) return
      const m = L.map(el.current, { scrollWheelZoom: false }).setView(center, zoom); map.current = m
      let ok = 0, err = 0
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' })
        .on('tileload', () => { ok++; setBad(false) }).on('tileerror', () => { err++; if (!ok && err > 2) setBad(true) }).addTo(m)
      L.control.scale({ imperial: true, metric: true }).addTo(m)
    }).catch(() => setBad(true))
    return () => { dead = true; map.current?.remove(); map.current = null }
  }, [near])
  useEffect(() => { map.current?.setView(center, zoom) }, [center[0], center[1], zoom])
  return <div className="live"><div ref={el} style={{ height }} role="application" aria-label={label} />{bad && <p className="live-bad">The map provider is not responding right now. Use the links below, and the rest of this lesson still works.</p>}</div>
}
