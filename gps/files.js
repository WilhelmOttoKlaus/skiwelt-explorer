import { slots } from '../engine.js'
import { moving, limit } from './analysis.js'
export function record(day, start = Date.now()) {
  return {
    id: crypto.randomUUID(),
    day,
    start,
    end: null,
    status: 'active',
    source: 'GPS',
    points: [],
    pauses: [],
    edits: {},
  }
}
const range = (x, a, b) => Number.isFinite(x) && x >= a && x <= b
const check = (ok) => {
  if (!ok)
    throw Error('Ungültige GPS-Datei. Geordnete Punkte mit Datum, Uhrzeit und Zeitzone benötigt.')
}
export function valid(p) {
  return (
    Array.isArray(p?.pos) &&
    p.pos.length === 2 &&
    range(p.pos[0], -180, 180) &&
    range(p.pos[1], -90, 90) &&
    Number.isSafeInteger(p.t) &&
    range(p.t, 0, 8640000000000000) &&
    range(p.a, 0, 100000) &&
    (p.z == null || range(p.z, -1000, 15000))
  )
}
export function archive(records) {
  return JSON.stringify({
    format: 'skiwelt-gps-1',
    units: 'm, seconds, km/h, timestamps in ms UTC',
    records: records.map(({ result, count, ...r }) => ({
      ...r,
      end: result.end,
      stats: result.stats,
      assignments: result.sections,
    })),
  })
}
export function readArchive(text, d) {
  const pack = JSON.parse(text)
  check(pack.format === 'skiwelt-gps-1' && Array.isArray(pack.records) && pack.records.length > 0)
  return pack.records.map((r) => {
    check(
      slots.includes(r.day) &&
        /^[a-f0-9-]{36}$/.test(r.id) &&
        typeof r.id === 'string' &&
        Number.isSafeInteger(r.start) &&
        r.start >= 0,
    )
    const out = record(r.day, r.start)
    out.id = r.id
    out.source = r.source === 'GPX' ? 'GPX' : 'GPS'
    out.end = r.end ?? r.points.at(-1)?.t ?? r.start
    check(Number.isSafeInteger(out.end) && range(out.end, r.start, 8640000000000000))
    out.status = 'done'
    let prev = r.start - 1
    for (const p of r.points) {
      check(valid(p) && p.t > prev && p.t <= out.end)
      out.points.push({
        t: p.t,
        pos: p.pos,
        a: p.a,
        z: p.z ?? null,
        s: range(p.s, 0, 42) ? p.s : null,
        cut: !!p.cut,
        quiet: !!p.quiet,
      })
      prev = p.t
    }
    prev = r.start
    for (const [a, b] of r.pauses) {
      const finish = b ?? out.end
      check(
        Number.isSafeInteger(a) &&
          Number.isSafeInteger(finish) &&
          range(a, prev, finish) &&
          finish <= out.end,
      )
      out.pauses.push([a, finish])
      prev = finish
    }
    for (const [k, { kind, id }] of Object.entries(r.edits)) {
      check(/^\d+$/.test(k) && range(+k, r.start, out.end))
      check(
        id === null
          ? [...moving, 'stop', 'gap'].includes(kind)
          : typeof id === 'string' &&
              Object.hasOwn(d.geo, id) &&
              { L: 'lift', P: 'ski', H: 'hut' }[id[0]] === kind,
      )
      out.edits[k] = { kind, id }
    }
    return out
  })
}
export function gpx(r) {
  const body = r.result.points
    .map(
      (p, i, all) =>
        (i && (p.cut || p.t - all[i - 1].t > limit) ? '</trkseg><trkseg>' : '') +
        '<trkpt lat="' +
        p.pos[1] +
        '" lon="' +
        p.pos[0] +
        '">' +
        (p.z == null ? '' : '<ele>' + p.z + '</ele>') +
        '<time>' +
        new Date(p.t).toISOString() +
        '</time></trkpt>',
    )
    .join('\n')
  return (
    '<?xml version="1.0" encoding="UTF-8"?><gpx version="1.1" creator="SkiWelt Explorer" xmlns="http://www.topografix.com/GPX/1/1"><trk><name>SkiWelt</name><trkseg>' +
    body +
    '</trkseg></trk></gpx>'
  )
}
export function readGPX(text, day) {
  check(!/<!DOCTYPE|<!ENTITY/i.test(text))
  const xml = new DOMParser().parseFromString(text, 'application/xml')
  check(xml.documentElement.localName === 'gpx' && !xml.querySelector('parsererror'))
  const children = (n, tag) => Array.from(n.children).filter((x) => x.localName === tag)
  const points = []
  for (const trk of children(xml.documentElement, 'trk'))
    for (const seg of children(trk, 'trkseg')) {
      let cut = true
      for (const node of children(seg, 'trkpt')) {
        const field = (name) => children(node, name)[0]?.textContent.trim()
        const time = field('time'),
          z = field('ele')
        check(time && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(Z|[+-]\d\d:\d\d)$/i.test(time))
        const pos = ['lon', 'lat'].map((name) => {
          const x = node.getAttribute(name)?.trim()
          check(x)
          return Number(x)
        })
        const p = { pos, t: Date.parse(time), z: z ? Number(z) : null, a: 12, cut }
        check(valid(p) && (!points.length || p.t >= points.at(-1).t))
        if (p.t === points.at(-1)?.t) continue
        points.push(p)
        cut = false
      }
    }
  check(points.length >= 2)
  return [{ ...record(day, points[0].t), source: 'GPX', status: 'done', end: points.at(-1).t, points }]
}
export function download(data, type, name) {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([data], { type }))
  link.download = 'skiwelt-' + name
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(link.href), 60000)
}
