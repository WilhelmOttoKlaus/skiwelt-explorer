import { segments } from './engine.js'
import { escape as h, icon } from './ui.js'

const colors = { rot: '#ce2440', blau: '#0069be', schwarz: '#151626', Skiroute: '#bc6100' }
export function showMap(d, week, day, mode, stats, events, focus, huts) {
  const L = window.L
  const map = L.map('map', {
    zoomAnimation: false,
    fadeAnimation: false,
    minZoom: 10,
    maxZoom: 18,
    zoomSnap: 0.25,
    preferCanvas: true,
    attributionControl: false,
    maxBounds: [
      [47.31, 12.08],
      [47.61, 12.41],
    ],
  })
  L.imageOverlay('./data/terrain.webp', [
    [47.34, 12.12],
    [47.58, 12.36],
  ]).addTo(map)
  const latlng = ([x, y]) => [y, x]
  const lines = (geo, style, label) => {
    const path = L.polyline(
      geo.map((p) => p.map(latlng)),
      style,
    ).addTo(map)
    if (label) path.bindPopup(label)
    return path
  }
  const markers = []
  const marker = (pos, html, style, label, size, min = 0) => {
    const m = L.marker(latlng(pos), {
      icon: L.divIcon({ className: style, html, iconSize: size }),
      title: label,
      keyboard: false,
    }).bindPopup(h(label))
    markers.push({ m, min, pos: latlng(pos), size, style })
  }
  const blocked = d.operations.days[day.date]?.closed || []
  for (const [id, g] of Object.entries(d.geo)) {
    const a = d.catalog[id],
      lift = id[0] === 'L',
      hut = id[0] === 'H',
      done = stats.unique.has(id)
    const title =
      (lift ? 'Lift ' : hut ? '' : 'Piste ') +
      a.no +
      ' ' +
      a.name +
      (a.level ? ' · ' + a.level : '') +
      (done ? ' · gefahren' : '') +
      (blocked.includes(id) ? ' · gesperrt' : '')
    if (hut) {
      if (huts || id === focus) marker(g, icon('hut'), 'hutpin', title, [28, 28], id === focus ? 0 : 13)
      continue
    }
    const muted = ['day', 'week'].includes(mode)
    let color = lift
      ? '#254765'
      : mode === 'coverage'
        ? done
          ? '#007256'
          : '#8059b1'
        : colors[a.level]
    if (blocked.includes(id)) color = '#687178'
    lines(
      g,
      {
        color,
        weight: lift ? 2 : done && mode === 'coverage' ? 5 : 3,
        opacity: muted ? 0.27 : 0.94,
        dashArray: lift ? '5 4' : a.level === 'Skiroute' ? '2 4' : null,
      },
      h(title),
    )
    if (!muted && a.no)
      marker(
        g[0][Math.floor(g[0].length / 2)],
        '<b style="background:' + color + '">' + h(a.no) + '</b>',
        'mapnum',
        title,
        [34, 21],
        14.5,
      )
  }
  const pts = [],
    pins = []
  for (const t of week) {
    if (mode !== 'week' && (mode !== 'day' || t !== day)) continue
    for (const s of t.plan?.steps || []) {
      const e = d.network[s.k],
        a = d.catalog[e.id] || e
      const label = s.i + 1 + '. ' + (a.no || '') + ' ' + a.name + ' → ' + e.end
      const shape = segments(d, e),
        active = focus === s.key,
        done = events.some((x) => x.key === s.key)
      const color = mode === 'week' ? t.color : done ? '#00652a' : t.color
      lines(shape, { color: 'white', opacity: 0.9, weight: active ? 11 : 7, interactive: false })
      lines(
        shape,
        { color, weight: active ? 8 : 4, dashArray: e.parts ? null : '8 5' },
        h(t.title + ' · ' + label),
      )
      if (mode === 'day') {
        pts.push(...shape.flat())
        const pos = shape[0][Math.floor(shape[0].length / 2)]
        const same = pins.find((p) => p.pos[0] === pos[0] && p.pos[1] === pos[1])
        if (same) {
          same.n.push(s.i + 1)
          same.label += ' / ' + label
        } else pins.push({ pos, n: [s.i + 1], label, color })
      }
    }
  }
  for (const p of pins)
    marker(
      p.pos,
      '<b style="background:' + p.color + '">' + p.n.join('/') + '</b>',
      'pin',
      p.label,
      [30, 30],
    )
  const towns = {
    Hopfgarten: 'L20',
    Itter: 'L30',
    Söll: 'L40',
    Brixen: 'L1',
    Westendorf: 'L110',
    Scheffau: 'L61',
    Ellmau: 'L80',
    Going: 'L100',
  }
  for (const [place, id] of Object.entries(towns))
    marker(
      d.geo[id][0][0],
      h(place),
      'town',
      place + ' · Talstation',
      [92, 16],
      mode === 'day' ? 12 : 10,
    )
  function refresh() {
    const used = []
    const rank = { pin: 0, town: 1, hutpin: 2, mapnum: 3 }
    for (const { m, min, pos, size, style } of markers.sort((a, b) => rank[a.style] - rank[b.style])) {
      const { x, y } = map.latLngToLayerPoint(pos)
      const [w, h] = size
      if (
        map.getZoom() < min ||
        used.some(
          (box) =>
            Math.abs(box.x - x) < (box.w + w) / 2 + 4 && Math.abs(box.y - y) < (box.h + h) / 2 + 3,
        )
      ) {
        m.remove()
        continue
      }
      used.push({ x, y, w, h })
      m.addTo(map)
    }
  }
  map.on('zoomend', refresh)
  const chosen = day.plan?.steps.find((s) => s.key === focus)
  if (chosen)
    map.fitBounds(segments(d, d.network[chosen.k]).flat().map(latlng), {
      padding: [40, 45],
      maxZoom: 16,
    })
  else if (d.geo[focus]) {
    const g = d.geo[focus]
    if (focus.startsWith('H')) map.setView(latlng(g), 16)
    else {
      lines(g, { weight: 7, color: '#ff5d13' }, h(d.catalog[focus].name)).bringToFront()
      map.fitBounds(g.flat().map(latlng), { padding: [40, 45], maxZoom: 16 })
    }
  } else
    map.fitBounds(
      pts.length
        ? pts.map(latlng)
        : [
            [47.39, 12.15],
            [47.54, 12.335],
          ],
      { padding: [20, 26] },
    )
  refresh()
  L.control.scale({ imperial: false }).addTo(map)
  return map
}
