import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { datasets, validate, optimize } from '../engine.js'
import { stats, toggle } from '../progress.js'
import { combine } from '../gps/progress.js'
import { analyze, summarize } from '../gps/analysis.js'
import { record, readArchive, archive, gpx } from '../gps/files.js'
import { indexMap, metres } from '../gps/match.js'
import { trace } from './traces.js'
const d = validate(
  Object.fromEntries(datasets.map((n) => [n, JSON.parse(readFileSync('data/' + n + '.json'))])),
)
const week = optimize(d),
  index = indexMap(d)
const P = 'P29979896',
  L = 'L20'
const ski = trace(d.geo[P][0]),
  lift = trace(d.geo[L][0], undefined, 4, 620, 0.25)
function trip(points, options = {}, map = index) {
  const r = { ...record('west', points[0].t), points, end: points.at(-1).t, status: 'done', ...options }
  r.result = analyze(map, r)
  return r
}
function after(points, t) {
  return points.map((p, i) => ({ ...p, t: p.t - points[0].t + t, cut: i === 0 }))
}
const reps = [...ski, ...after(lift, ski.at(-1).t + 60000)]
reps.push(...after(ski, reps.at(-1).t + 60000))
test('OSM descent and lift, actual distance, elevation, speed and time', () => {
  const s = trip(ski).result.stats,
    l = trip(lift).result.stats
  assert.equal(s.ids[P], 1)
  assert.equal(l.ids[L], 1)
  assert.ok(Math.abs(s.lengths.ski - 2577) < 6)
  assert.ok(Math.abs(s.down - 515) < 3)
  assert.ok(Math.abs(l.up - 505) < 3)
  assert.ok(Math.abs(s.peak - 32.4) < 0.1 && Math.abs(s.average - 32.4) < 0.1)
  assert.equal(l.lengths.ski, 0)
  assert.equal(l.duration, l.times.lift)
  assert.equal(s.duration, s.times.ski)
  assert.equal(s.runs, 1)
  assert.equal(l.lifts, 1)
})
test('repeat and map matching across separate track segments, day vs holiday', () => {
  const r = trip(reps),
    s = r.result.stats
  assert.equal(s.runs, 2)
  assert.equal(s.gaps, 120)
  assert.equal(s.ids[P], 2)
  const e = combine(d, week, [], [r])
  assert.deepEqual(e.map((x) => x.key).slice(0, 2), ['west:20a:1', 'west:L20:1'])
  assert.equal(stats(d, e).repeats, 1)
  assert.equal(summarize([r.result, trip(lift).result]).lifts, 2)
})
test('a single fix, sparse points and partial tracks never complete a piste', () => {
  for (const points of [[ski[0]], ski.slice(0, 3), ski.slice(15, 55)]) {
    const r = trip(points)
    assert.equal(combine(d, week, [], [r]).length, 0)
  }
  const r = trip(ski.slice(15, 55))
  assert.equal(r.result.sections[0].confidence, 1)
  r.edits[r.start] = { kind: 'ski', id: P }
  r.result = analyze(index, r)
  assert.equal(combine(d, week, [], [r])[0].edge, undefined)
})
test('parallel tracks and a shared middle section require evidence outside the overlap', () => {
  const line = [
      [12, 47],
      [12.013, 47],
    ],
    next = [
      [12, 47.00004],
      [12.013, 47.00004],
    ]
  const map = indexMap({ geo: { P1: [line], P2: [next] } })
  const r = trip(trace(line), {}, map)
  assert.equal(r.result.sections[0].confidence, 0)
  const crossing = indexMap({
    geo: {
      P1: [line],
      P2: [
        [
          [12.006, 47.007],
          [12.006, 46.993],
        ],
      ],
    },
  })
  assert.equal(trip(trace(line), {}, crossing).result.stats.ids.P1, 1)
  const shared = indexMap({
    geo: {
      P1: [line],
      P2: [
        [
          [12.003, 47],
          [12.01, 47],
        ],
      ],
    },
  })
  assert.deepEqual(trip(trace(line), {}, shared).result.stats.ids, {})
})
test('reversed direction and climbing on a piste cannot earn it', () => {
  assert.ok(!trip(trace([...d.geo[P][0]].reverse())).result.stats.ids[P])
  assert.equal(trip(trace(d.geo[P][0], undefined, 8, 600, 0.18)).result.stats.lengths.ski, 0)
})
test('GPS spikes and poor accuracy are discarded without adding distance', () => {
  const points = structuredClone(ski)
  points[6].pos[0] += 0.01
  points[12].a = 90
  const r = trip(points)
  assert.equal(r.result.filtered, 2)
  assert.ok(Math.abs(r.result.stats.total - 2577) < 15)
  assert.equal(r.result.stats.ids[P], 1)
})
test('stationary jitter, hut suggestion indoors and confirmed pause', () => {
  const [lon, lat] = d.geo.H2691431509
  const pts = Array.from({ length: 101 }, (_, i) => ({
    pos: [lon + Math.sin(i) * 0.000025, lat],
    a: 7,
    t: 1000 + 5000 * i,
    z: 900,
  }))
  const r = trip(pts)
  assert.equal(r.result.stats.total, 0)
  assert.equal(r.result.stats.pauses, 500)
  const indoor = trip([pts[0], pts.at(-1)])
  const s = indoor.result.sections[0]
  assert.equal(s.kind, 'gap')
  assert.equal(s.candidate, 'H2691431509')
  assert.equal(s.id, null)
  indoor.edits[s.start] = { kind: 'hut', id: s.candidate }
  const a = analyze(index, indoor)
  assert.equal(a.stats.pauses, 500)
  assert.equal(a.stats.gaps, 500)
  assert.equal(a.stats.duration, 500)
  assert.equal(a.stats.total, 0)
})
test('walking, unknown motion, transfer and downhill without a catalogue', () => {
  const line = [
    [11.9, 47],
    [11.906, 47],
  ]
  for (const [v, rise, kind] of [
    [1.4, 0, 'walk'],
    [5, 0, 'other'],
    [16, 0.01, 'transfer'],
    [9, -0.15, 'ski'],
  ]) {
    const r = trip(trace(line, undefined, v, 1100, rise))
    assert.ok(r.result.stats.lengths[kind] > 400, kind)
    assert.equal(combine(d, week, [], [r]).length, 0)
  }
})
test('manual pause and genuine loss of signal cannot stitch a run together', () => {
  const p = ski.slice(0, 19),
    t = p.at(-1).t
  const r = trip([...p, ...after(ski.slice(70), t + 90000)], { pauses: [[t + 5000, t + 65000]] })
  assert.ok(r.result.stats.total < 1700)
  assert.equal(r.result.stats.pauses, 60)
  assert.equal(r.result.stats.gaps, 30)
  assert.equal(r.result.stats.ids[P], undefined)
  assert.equal(gpx(r).split('<trkseg>').length, 3)
})
test('collector keeps manual history across confirmation, repeats, corrections and deletion', () => {
  const r = trip(reps)
  for (const edge of [true, false]) {
    const state = { events: [] }
    if (edge)
      toggle(
        state,
        week[1],
        week[1].plan.steps.find((s) => s.id === P),
      )
    else state.events.push({ id: P, key: 'manual:123', day: 'west' })
    const original = structuredClone(state.events)
    const e = combine(d, week, state.events, [r])
    assert.equal(stats(d, e).rides, 2)
    assert.equal(e.filter((x) => x.key === 'west:20a:1').length, 1)
    assert.deepEqual(combine(d, week, state.events, []), original)
  }
  r.edits[r.start] = { kind: 'other', id: null }
  assert.equal(analyze(index, r).stats.ids[P], 1)
})
test('JSON stores edits and sections, ignores forged stats, rejects invalid coordinates', () => {
  const r = trip(reps, { edits: { [reps[0].t]: { kind: 'ski', id: null } } })
  const bag = JSON.parse(archive([r]))
  assert.ok(bag.records[0].assignments.length)
  bag.records[0].stats.total = 1
  const copy = readArchive(JSON.stringify(bag), d)[0]
  assert.deepEqual(analyze(index, copy).stats, r.result.stats)
  bag.records[0].points[0].pos[0] = 200
  assert.throws(() => readArchive(JSON.stringify(bag), d))
})
test('replay the first line of all mapped piste and lift IDs, synthetic ideal traces only', () => {
  const counts = { P: 0, L: 0 }
  for (const [id, lines] of Object.entries(d.geo)) {
    if (id[0] === 'H') continue
    const lift = id[0] === 'L'
    const r = trip(trace(lines[0], undefined, lift ? 4 : 9, 1200, lift ? 0.2 : -0.2))
    for (const s of r.result.sections) if (s.id) assert.equal(s.id, id)
    if (r.result.stats.ids[id]) counts[id[0]]++
  }
  console.log('Ideal synthetic lines with secure match', counts)
  assert.ok(counts.P >= 150 && counts.L >= 65)
})

test('bounded synthetic noise on the two Hopfgarten lines', () => {
  let seed = 5
  for (const noise of [2, 4, 7]) {
    const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5) * noise * 2
    for (const [id, line] of [
      [P, ski],
      [L, lift],
    ]) {
      const points = line.map((p) => ({
        ...p,
        a: Math.max(6, noise * 2),
        pos: [p.pos[0] + random() / 75200, p.pos[1] + random() / 111190],
      }))
      const r = trip(points)
      assert.equal(r.result.stats.ids[id], 1)
      assert.ok(Math.abs(r.result.stats.total / trip(line).result.stats.total - 1) < 0.08)
      if (id === L) assert.equal(r.result.stats.lengths.ski, 0)
    }
  }
})
test('over seven hours, 30 lift and descent pairs and a JSON reload', () => {
  const points = []
  for (let k = 0; k < 30; k++)
    for (const line of [lift, ski]) {
      const t = (points.at(-1)?.t || 0) + 45000
      for (let i = 1; i < line.length; i++) {
        const p = line[i - 1],
          q = line[i]
        for (let n = 0; n < 3; n++)
          points.push({
            ...p,
            t: t + (p.t - line[0].t) + Math.floor(((q.t - p.t) * n) / 3),
            pos: p.pos.map((v, j) => v + ((q.pos[j] - v) * n) / 3),
            z: p.z + ((q.z - p.z) * n) / 3,
          })
      }
    }
  const r = trip(points)
  const copy = readArchive(archive([r]), d)[0]
  assert.deepEqual(analyze(index, copy).stats, r.result.stats)
  assert.ok(r.result.stats.duration >= 7 * 3600)
  assert.equal(r.result.stats.runs, 30)
  assert.equal(r.result.stats.lifts, 30)
  assert.deepEqual(r.result.stats.ids, { [P]: 30, [L]: 30 })
})
