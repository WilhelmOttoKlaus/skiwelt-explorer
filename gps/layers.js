import { kinds, moving, limit } from './analysis.js'
import { icon } from '../ui.js'

export const colors = {
  ski: '#007764',
  lift: '#8439ac',
  walk: '#b84d00',
  other: '#3c4656',
  transfer: '#3c4656',
  stop: '#b9ccdb',
  gap: '#d49e29',
}
const dash = { ski: null, lift: '10 5', walk: '2 7', other: '4 5', transfer: '4 5' }
export function controls() {
  return `<div class="gpsMap"><div class="row"><button data-gps="locate" class="primary grow">${icon('tracker')} Mein Standort</button><button data-gps="follow">Folgen</button></div>
 <div id="gpsFix"></div><small id="gpsOffset"></small></div>`
}
export function legend() {
  return `<div class="gpsLegend">${moving
    .slice(0, 4)
    .map(
      (k) =>
        `<span style="color:${colors[k]}">${k === 'ski' ? '━' : k === 'lift' ? '┅' : '┈'} ${kinds[k]}</span>`,
    )
    .join(
      '',
    )}<button class="ghost" data-gps="fit">GPS-Spur zeigen</button><button data-gps="offset">Routenabstand</button></div>`
}
export function lines(map, records) {
  const L = window.L
  if (!map.gps) {
    map.createPane('tracks').style.zIndex = 450
    map.gps = L.layerGroup().addTo(map)
  }
  map.gps.clearLayers()
  map.trackBounds = L.latLngBounds([])
  for (const { result } of records)
    for (const s of result.sections) {
      if (!s.m || !moving.includes(s.kind) || s.gap) continue
      const path = result.points.slice(s.i, s.j + 1).map((p) => [p.pos[1], p.pos[0]])
      const style = {
        pane: 'tracks',
        weight: 5,
        interactive: false,
        opacity: 1,
        dashArray: dash[s.kind],
      }
      L.polyline(path, { ...style, weight: 8, color: 'white' }).addTo(map.gps)
      L.polyline(path, { ...style, color: colors[s.kind] }).addTo(map.gps)
      map.trackBounds.extend(path)
    }
}
export function dot(map, t) {
  const L = window.L,
    p = t.position
  const old = p && Date.now() - p.t > limit
  if (!p) {
    map.live?.clearLayers()
    return
  }
  const latlng = [p.pos[1], p.pos[0]]
  if (map.last !== p || map.stale !== old) {
    map.last = p
    map.stale = old
    if (!map.live) {
      map.createPane('live').style.zIndex = 630
      map.live = L.layerGroup().addTo(map)
    }
    map.live.clearLayers()
    const color = old || p.a > 35 ? '#5e6572' : '#005df5'
    L.circle(latlng, {
      color,
      radius: p.a,
      weight: 1.5,
      fillOpacity: 0.14,
      pane: 'live',
      interactive: false,
    }).addTo(map.live)
    const html = `<div class="gpsPoint" style="background:${color};transform:rotate(${p.heading || 0}deg)">${!old && p.heading != null ? '<i></i>' : ''}</div>`
    L.marker(latlng, {
      pane: 'live',
      icon: L.divIcon({ className: 'gpsMarker', html, iconSize: [22, 22] }),
      keyboard: false,
      interactive: false,
    }).addTo(map.live)
  }
  if (!old && p.a <= 35 && (t.center || t.follow) && map.options.maxBounds.contains(latlng)) {
    if (t.center || map.centered !== p) {
      map.setView(latlng, Math.max(map.getZoom(), 15), { animate: false })
      map.centered = p
    }
    t.center = false
  }
}
