import { metres, nearby, choose, identify } from './match.js'
export const limit = 30000
export const kinds = {
  ski: 'Abfahrt',
  lift: 'Lift',
  walk: 'Fußweg',
  other: 'Unbekannt',
  transfer: 'Transfer',
  stop: 'Stillstand',
  hut: 'Hüttenpause',
  wait: 'Ohne Messung',
  gap: 'Messlücke',
  pause: 'Pausiert',
}
export const moving = ['ski', 'lift', 'walk', 'other', 'transfer']
const cache = new WeakMap()
const speed = (a, b) => (metres(a.pos, b.pos) * 1000) / (b.t - a.t)

function clean(raw) {
  const points = []
  let cut = false
  for (let i = 0; i < raw.length; i++) {
    const p = raw[i],
      a = points.at(-1),
      b = raw[i + 1]
    cut ||= !!p.cut
    if (p.a > 35 || (a && p.t <= a.t)) continue
    if (a && !cut && p.t - a.t <= limit) {
      const v = speed(a, p)
      if (v > 42) continue
      if (b && !b.cut && b.t > p.t && b.t - a.t <= limit && b.a <= 35) {
        // Isolated out-and-back spikes and abrupt single-sample accelerations
        const next = speed(p, b),
          direct = speed(a, b)
        if (
          (v > 12 && next > 12 && direct < 0.32 * Math.min(v, next)) ||
          (v > 22 && Math.abs(next - v) > 18 && direct < 0.75 * v)
        )
          continue
      }
    }
    points.push(cut && !p.cut ? { ...p, cut: true } : p)
    cut = false
  }
  return points
}
function edgesFor(index, points, r, end) {
  const edges = []
  const split = (start, finish, left, right) => {
    let t = start
    function part(to, kind) {
      if (to > t)
        edges.push({
          start: t,
          end: to,
          m: 0,
          kind: kind === 'gap' && !(left && right) && to - t < limit ? 'wait' : kind,
          left,
          right,
        })
      t = to
    }
    for (const [a, b] of r.pauses) {
      if (a >= finish || (b ?? end) <= t) continue
      part(Math.max(t, a), 'gap')
      part(Math.min(finish, b ?? end), 'pause')
    }
    part(finish, 'gap')
  }
  if (!points.length) {
    split(r.start, end)
    return edges
  }
  let i = 0,
    anchor = points[0]
  split(r.start, anchor.t)
  for (let j = 1; j < points.length; j++) {
    const a = points[i],
      b = points[j]
    if (b.cut || b.t - points[j - 1].t > limit) {
      const prev = points[j - 1]
      if (prev.t > a.t) edges.push({ start: a.t, end: prev.t, kind: 'stop', m: 0, i, j: j - 1 })
      split(prev.t, b.t, prev, b)
      i = j
      anchor = b
      continue
    }
    const m = metres(anchor.pos, b.pos),
      secs = (b.t - a.t) / 1000
    const drift = Math.min(21, Math.max(b.quiet ? 9 : 5, (anchor.a + b.a) * 0.65))
    if (m < drift || m / secs < 0.45 || (b.s != null && b.s < 0.35 && m < drift * 2)) {
      if (secs < 8 && j < points.length - 1) continue
      edges.push({ start: a.t, end: b.t, kind: 'stop', m: 0, i, j })
    } else {
      const v = m / secs
      let c = cache.get(b)
      if (c?.a !== a || c?.anchor !== anchor || c?.index !== index) {
        c = { a, anchor, index, near: nearby(index, anchor, b, v) }
        cache.set(b, c)
      }
      edges.push({ start: a.t, end: b.t, i, j, m, v, near: c.near })
      anchor = b
    }
    i = j
  }
  split(points.at(-1).t, end)
  for (let k = 0; k < edges.length; k++) {
    const e = edges[k]
    if (e.kind) continue
    e.hit = choose(edges, k)
    e.kind = e.hit?.id[0] === 'L' ? 'lift' : e.hit ? 'ski' : e.v < 2.1 ? 'walk' : 'other'
  }
  return edges
}
function height(points, i, j) {
  // Median of adjacent samples, then hysteresis. Never infer elevation from distance.
  let low,
    high,
    prev,
    up = 0,
    down = 0,
    missing = false
  for (let k = i; k <= j; k++) {
    const z = points[k].z
    if (z == null) {
      missing = true
      prev = null
      continue
    }
    const trio = [k > i ? (points[k - 1].z ?? z) : z, z, k < j ? (points[k + 1].z ?? z) : z]
    const h = trio.sort((a, b) => a - b)[1]
    if (prev != null) {
      const delta = h - prev
      if (Math.abs(delta) < 6 && k < j) continue
      if (Math.abs(delta) > Math.max(20, (points[k].t - points[k - 1].t) * 0.015)) {
        missing = true
        prev = h
        continue
      }
      if (Math.abs(delta) >= 4 || (k === j && Math.abs(delta) >= 1)) {
        up += Math.max(0, delta)
        down += Math.max(0, -delta)
      }
    }
    prev = h
    low ??= h
    high = h
  }
  return { up, down, delta: high == null ? null : high - low, missing }
}
function classify(index, points, edges, edits) {
  const first = edges[0],
    last = edges.at(-1)
  const { start, i } = first,
    { end, j } = last,
    seconds = (end - start) / 1000
  const m = edges.reduce((n, e) => n + e.m, 0),
    v = m / seconds
  let kind = first.kind
  let match = { confidence: 0 },
    elevation = { up: 0, down: 0 }
  if (m) {
    elevation = height(points, i, j)
    const dz = elevation.delta
    match = identify(edges)
    if ((kind === 'lift' && dz != null && dz < -12) || (kind === 'ski' && (dz > 12 || v < 2.1))) {
      kind = v < 2.1 ? 'walk' : 'other'
      match.confidence = 0
    } else if (
      kind === 'other' &&
      m > 60 &&
      dz != null &&
      dz < -12 &&
      -dz / m > 0.065 &&
      v >= 2.5 &&
      v < 26
    ) {
      kind = 'ski' // estimated downhill movement without a map assignment
    } else if (kind === 'other' && v >= 9 && m >= 150 && dz != null && Math.abs(dz) / m < 0.035) {
      kind = 'transfer'
    }
    if (edges.length < 3 && ['ski', 'lift'].includes(kind)) kind = 'other'
    if (match.confidence === 2 && (dz == null || Math.abs(dz) < 6) && (v < 2.8 || elevation.missing))
      match.confidence = 1
  } else if (seconds >= 300 && kind !== 'pause') {
    const a = first.left ?? points[i],
      b = last.right ?? points[j]
    if (a && b) {
      const hut = index.huts
        .map((h) => ({ id: h.id, off: Math.max(metres(a.pos, h.pos), metres(b.pos, h.pos)) }))
        .filter((h) => h.off <= 65)
        .sort((a, b) => a.off - b.off)[0]
      if (hut) match = { candidate: hut.id, confidence: 1 }
    }
  }
  // Ignore an edit if an imported file tries to turn a gap into motion.
  const change = edits[start]
  const edit =
    change &&
    (m
      ? moving.includes(change.kind)
      : kind === 'gap' || kind === 'stop'
        ? change.kind === kind || change.kind === 'hut'
        : false)
      ? change
      : null
  const id = !edit ? (match.confidence === 2 ? match.candidate : null) : edit.id
  const gap = kind === 'gap'
  if (edit) kind = edit.kind
  // A confirmed indoor stop may account for time, never fill a hole with a track.
  let peak = 0
  for (let k = 1; k < edges.length; k++)
    peak = Math.max(peak, Math.min(edges[k - 1].v || 0, edges[k].v || 0))
  return { start, end, i, j, seconds, m, kind, ...elevation, ...match, id, edited: !!edit, gap, peak }
}
export function analyze(index, r, now = Date.now()) {
  const end = Math.max(r.end ?? now, r.start, r.points.at(-1)?.t || 0)
  const points = clean(r.points),
    edges = edgesFor(index, points, r, end)
  const sections = []
  for (let i = 0; i < edges.length; ) {
    const first = edges[i]
    let j = i + 1
    while (
      j < edges.length &&
      edges[j].kind === first.kind &&
      edges[j].hit?.id === first.hit?.id &&
      !['gap', 'pause'].includes(first.kind)
    )
      j++
    const section = classify(index, points, edges.slice(i, j), r.edits)
    sections.push(section)
    i = j
  }
  const result = { points, sections, filtered: r.points.length - points.length, end, start: r.start }
  result.stats = summarize([result])
  return result
}
export function summarize(results) {
  const times = Object.fromEntries(Object.keys(kinds).map((k) => [k, 0])),
    lengths = { ...times }
  const ids = {}
  let down = 0,
    up = 0,
    total = 0,
    runs = 0,
    lifts = 0,
    peak = 0,
    gaps = 0,
    filtered = 0,
    missing = false
  for (const result of results) {
    let prev = null,
      lastLift = null
    filtered += result.filtered
    for (const s of result.sections) {
      times[s.kind] += s.seconds
      lengths[s.kind] += s.m
      total += s.m
      if (s.gap) gaps += s.seconds
      missing ||= !!s.missing
      if (s.kind === 'ski') {
        down += s.down
        peak = Math.max(peak, s.peak)
        if (prev !== 'ski') runs++
      }
      if (s.kind === 'lift' && (prev !== 'lift' || (s.id && lastLift && s.id !== lastLift))) lifts++
      if (s.kind === 'lift') lastLift = s.id
      if (['ski', 'lift', 'walk', 'other'].includes(s.kind)) up += s.up
      if (s.id) ids[s.id] = (ids[s.id] || 0) + 1
      if (s.kind !== 'stop' || s.seconds > 120) prev = s.kind
    }
  }
  return {
    times,
    lengths,
    total,
    down,
    up,
    runs,
    lifts,
    ids,
    peak: peak * 3.6,
    average: times.ski ? (3.6 * lengths.ski) / times.ski : 0,
    pauses: times.pause + times.stop + times.hut,
    duration: Object.values(times).reduce((a, b) => a + b, 0),
    gaps,
    filtered,
    missing,
  }
}
