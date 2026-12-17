import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { datasets, validate, optimize, minutes, segments, schedule } from '../engine.js'
import { restore, merge, migrate, toggle, stats } from '../progress.js'

const raw = Object.fromEntries(
  datasets.map((n) => [n, JSON.parse(readFileSync('data/' + n + '.json'))]),
)
const d = validate(raw),
  week = optimize(d),
  c = d.catalog
const empty = () => migrate(d, { done: {}, pistes: [] })
function update(date, record, name = 'operations') {
  const obj = structuredClone(d)
  obj[name] = {
    updated: '2027-01-03T09:00:00+01:00',
    source: 'https://example.org/test',
    days: { [date]: record },
  }
  return obj
}
test('inventory and catalog linkage', () => {
  for (const [k, n] of Object.entries({ P: 178, L: 79, H: 81 })) {
    const rows = Object.entries(c).filter(([id]) => id[0] === k)
    assert.equal(rows.length, n)
    for (const [, a] of rows) {
      assert.ok(a.name && a.area && typeof a.no === 'string')
      if (k === 'P') assert.ok(['blau', 'rot', 'schwarz', 'Skiroute'].includes(a.level))
      for (const v of [a.m, a.hm]) if (v != null) assert.ok(Number.isInteger(v) && v > 0)
    }
  }
  assert.deepEqual(d.hours.window, ['08:45', '15:30'])
  assert.deepEqual(Object.keys(d.geo), Object.keys(d.catalog))
  for (const [id, a] of Object.entries(c)) {
    assert.ok(
      a.osm?.every((s) => /^[wn]\d+$/.test(s)),
      id,
    )
    assert.equal(a.slug, undefined)
    if (!id.startsWith('L')) assert.equal(id.slice(1), a.osm[0].slice(1))
  }
  for (const k in d.geo) {
    assert.ok(c[k])
    for (const [x, y] of k[0] === 'H' ? [d.geo[k]] : d.geo[k].flat())
      assert.ok(x > 12.12 && x < 12.36 && y > 47.34 && y < 47.58, k)
  }
})
test('every candidate is connected with a buffered return, no route uses a ski route', () => {
  for (const t of week) {
    assert.ok(t.plan && !t.plan.expert)
    for (const o of t.options) {
      assert.deepEqual(o.bad, [])
      assert.ok(o.at <= minutes(t.by))
      assert.equal(o.steps.length, new Set(o.steps.map((s) => s.key)).size)
      assert.equal(
        o.steps.some((s) => c[s.id]?.level === 'schwarz'),
        !!o.expert,
      )
      for (const s of o.steps) {
        if (s.close) assert.ok(s.at + s.dur <= s.close - 30)
        assert.ok(s.latest >= s.at)
        if (t.id === 'night' && s.k === '40a') assert.ok(s.at >= 19 * 60)
      }
    }
  }
})
test('geographic sanity of each transition and inner segment, no straight-line filler', () => {
  let max = 0
  for (const t of week)
    for (const o of t.options) {
      let last
      for (const k of o.path) {
        const e = d.network[k]
        for (const seg of segments(d, e)) {
          if (last) {
            const gap = Math.hypot((last[0] - seg[0][0]) * 75300, (last[1] - seg[0][1]) * 111190)
            max = Math.max(max, gap)
            assert.ok(gap <= 180, k + ' ' + gap)
          }
          last = seg.at(-1)
        }
      }
    }
  console.log('Largest transition gap (m)', Math.round(max))
})
test('global optimum and trip profile', () => {
  const ids = week.flatMap((t) => t.plan.ids)
  assert.ok(new Set(ids).size >= 55)
  assert.equal(week[1].date, '2027-01-05')
  assert.equal(week[1].title, 'Große Ski-Safari')
  for (const i of [1, 2, 4, 5])
    assert.deepEqual(
      week[i].plan.steps.filter((s) => s.rest).map((s) => s.rest.minutes),
      [30, 60, 30],
    )
  assert.ok(week[2].plan.at <= 14 * 60)
  assert.ok(week[1].plan.areas >= 4)
  assert.ok(week[3].plan.steps.every((s) => s.at >= 1110))
  assert.notEqual(week[0].plan.label, week[6].plan.label)
  assert.equal(optimize(d, { arrival: 'Schernthann' })[6].plan.label, 'Rigi & Mittelstation')
})
test('lift & piste closures replace variant, all variants blocked means no route', () => {
  const date = week[1].date
  const pack = update(date, { closed: ['L69', d.network['1b'].id] })
  const t = optimize(validate(pack), { west: week[1].plan.label })[1]
  assert.ok(t.plan && !t.plan.path.includes('L69') && !t.plan.path.includes('1b'))
  assert.equal(optimize(update(date, { closed: ['L20'] }))[1].plan, null)
  assert.equal(optimize(update(date, { closed: ['P29979896'] }))[1].plan, null)
  assert.ok(!optimize(update(date, { closed: ['SE'] }))[1].plan.path.includes('97-99'))
  assert.equal(optimize(update(date, { hours: { L20: ['10:00', '10:15'] } }))[1].plan, null)
  assert.equal(optimize(update(date, { avoid: ['20a'] }))[1].plan, null)
})
test('night, snow and weather switches and hut cancellation', () => {
  const date = week[3].date
  const w = optimize(update(date, { night: false }))
  assert.equal(w[3].plan, null)
  assert.ok(w[2].plan)
  assert.equal(optimize(update(date, { mode: 'stop' }, 'snow'))[2].plan, null)
  assert.equal(optimize(update(date, { visibility: 'poor' }, 'weather'))[2].plan.label, 'Nur Nordseite')
  assert.ok(
    !optimize(update(date, { closed: ['H110366600'] }))[2].plan.steps.some(
      (s) => s.rest?.hut === 'H110366600',
    ),
  )
})
test('every single used facility closure excludes affected routes', () => {
  for (const t of week) {
    const ids = new Set(t.options.flatMap((o) => o.steps.map((s) => s.id)).filter(Boolean))
    for (const id of ids) {
      const changed = update(t.date, { closed: [id] })
      for (const o of t.options)
        if (o.steps.some((s) => s.id === id)) assert.ok(schedule(changed, t, o).bad.length)
    }
  }
})
test('rejects invalid updates, unconnected paths, mandatory black and unknown closures', () => {
  const day = week[1].date
  for (const x of [
    { closed: ['L666'] },
    { open: ['L2'], closed: ['L2'] },
    { hours: { L1: ['09:00', '07:59'] } },
    { night: 'yes' },
    { typo: 1 },
  ])
    assert.throws(() => validate(update(day, x)))
  for (const f of [
    (x) => x.tours.days[0].options[0].path.pop(),
    (x) => (x.tours.days[4].options.at(-1).expert = false),
    (x) => x.tours.days[1].options[0].path.reverse(),
  ]) {
    const x = structuredClone(d)
    f(x)
    assert.throws(() => validate(x))
  }
})
test('migration and import preserve unmeasured entries, custom notes and location checks', () => {
  const names = [
    'Brixen 1 Kaslach',
    'Söll 40 Hohe Salve - Kraftalmabfahrt',
    'Brixen 7 Umfahrung',
    'Hopfgarten/Itter 24b Schernthann',
    'Hopfgarten/Itter 22 Hohe Salve Rigi',
  ]
  const a = migrate(d, { done: { 'west-0-Hopfgarten': true }, pistes: [...names, 'Neu', '22', '40'] })
  assert.equal(a.events.length, names.length)
  assert.deepEqual(a.notes, ['Neu', '40'])
  assert.equal(Object.keys(a.local).length, 2)
  assert.ok(Object.values(a.local).every((x) => x.m === null && x.hm === null))
  assert.throws(() => restore(d, { ...a, local: { P1234: a.local['P-local-7'] } }))
  assert.deepEqual(merge(a, restore(d, JSON.parse(JSON.stringify(a)))), a)
  assert.throws(() => restore(d, { ...a, events: [...a.events, a.events[0]] }))
  assert.throws(() => restore(d, { version: 1, events: [{ id: 'P999' }] }))
})
test('same-day manual check converted to a route check, toggle undone, one descent across multiple pieces', () => {
  const t = week[0],
    x = empty(),
    legs = t.plan.steps.filter((s) => s.id?.startsWith('P'))
  x.events.push({ day: t.id, id: legs[0].id, key: 'manual:1234' })
  toggle(x, t, legs[0])
  assert.equal(x.events.length, 1)
  toggle(x, t, legs[0])
  assert.equal(x.events.length, 0)
  t.plan.steps.forEach((s) => toggle(x, t, s))
  const a = stats(d, restore(d, x).events)
  assert.equal(a.runs, 1)
  assert.equal(a.rides, 3)
  assert.equal(a.repeats, 0)
  assert.equal(a.m, t.plan.m)
  assert.equal(a.hm, t.plan.hm)
  assert.equal(a.once, a.m)
})
test('two actual descents, same piste, no duplication on re-import', () => {
  const t = week[3],
    x = empty()
  t.plan.steps.filter((s) => s.k === '40a').forEach((s) => toggle(x, t, s))
  const a = stats(d, merge(x, x).events)
  assert.equal(a.runs, 2)
  assert.equal(a.rides, 2)
  assert.equal(a.unique.size, 1)
  assert.equal(a.repeats, 1)
  assert.equal(a.m, a.once * 2)
  assert.equal(a.levels.rot, 2)
})
test('all weekly totals agree after ticking every single step', () => {
  for (const t of week) {
    const x = empty()
    for (const s of t.plan.steps) toggle(x, t, s)
    const a = stats(d, restore(d, x).events)
    assert.equal(a.m, t.plan.m)
    assert.equal(a.hm, t.plan.hm)
    assert.equal(a.unique.size, t.plan.ids.length)
    assert.ok(a.once <= a.m)
  }
})
test('changing JSON and reoptimizing keeps independent progress and stable keys', () => {
  const t = week[1],
    x = empty()
  for (const s of t.plan.steps.slice(0, 7)) toggle(x, t, s)
  const changed = update(t.date, { closed: ['L69', 'P30833951'] })
  changed.tours.days[1].start = '08:15'
  const plan = optimize(validate(changed))[1].plan
  assert.ok(plan && !plan.path.includes('L69') && !plan.path.includes('6'))
  assert.deepEqual(restore(changed, x), x)
  assert.ok(plan.steps.some((s) => s.key === x.events[0].key))
})
test('black is disabled by default and unavailable without safe exit', () => {
  const t = week[4],
    choice = t.options.find((o) => o.expert)
  assert.ok(optimize(d, { safari: choice.label })[4].plan.expert)
  assert.ok(
    !optimize(update(t.date, { closed: [d.network['42'].id] }), { safari: choice.label })[4].plan
      .expert,
  )
})
test('computed optimum equals exhaustive cross-day search on all arrival/departure combinations', () => {
  const score = (plans) => {
    const unique = new Set(plans.flatMap((o) => o.ids))
    const visits = plans.reduce((n, o) => n + o.visits, 0)
    return (
      100 * unique.size -
      14 * (visits - unique.size) +
      plans.reduce(
        (v, o, i) =>
          v +
          4 * o.red +
          6 * o.areas -
          0.06 * (o.at - minutes(week[i].start)) -
          25 * Math.max(0, week[i].minLifts - o.lifts),
        0,
      )
    )
  }
  const plans = week.map((t) => t.plan),
    best = score(plans)
  for (const first of week[0].options)
    for (const last of week[6].options) {
      assert.ok(best >= score([first, ...plans.slice(1, 6), last]) - 1e-8)
    }
})
test('an earlier backup cannot count a manual entry again after attaching it to a route', () => {
  const x = empty(),
    t = week[0],
    s = t.plan.steps.at(-1)
  x.events.push({ day: t.id, id: s.id, key: 'manual:abc' })
  const before = structuredClone(x)
  toggle(x, t, s)
  for (const z of [merge(x, before), merge(before, x)]) assert.deepEqual(restore(d, z), x)
})
test('unverified timestamps, wrong field types and invalid source URLs are rejected', () => {
  for (const change of [
    { source: 'https://' },
    { updated: '2027-02-30T00:00:00Z' },
    { updated: '2027-01-03T09:00:00' },
  ]) {
    const x = update(week[3].date, { night: true })
    Object.assign(x.operations, change)
    assert.throws(() => validate(x))
  }
  for (const val of [{ closed: null }, { hours: null }])
    assert.throws(() => validate(update(week[3].date, val)))
})
test('every suggested break has a mapped hut close to its stopping point', () => {
  let max = 0
  for (const t of week)
    for (const o of t.options)
      for (const step of o.steps) {
        if (!step.rest) continue
        const a = segments(d, d.network[step.k]).at(-1).at(-1)
        const b = d.geo[step.rest.hut]
        max = Math.max(max, Math.hypot((a[0] - b[0]) * 75300, (a[1] - b[1]) * 111190))
      }
  console.log('Largest distance to break (m)', Math.round(max))
  assert.ok(max < 120)
})
test('standalone manifest, project path, local icons and PNG dimensions', () => {
  const manifest = JSON.parse(readFileSync('manifest.json', 'utf8'))
  assert.equal(manifest.display, 'standalone')
  assert.equal(manifest.scope, './')
  assert.equal(manifest.start_url, './')
  const icons = new Map(manifest.icons.map((o) => [o.sizes, o.src]))
  for (const size of [180, 192, 512]) {
    const png = readFileSync(size === 180 ? 'icon-180.png' : icons.get(size + 'x' + size))
    assert.equal(png.readUInt32BE(16), size)
    assert.equal(png.readUInt32BE(20), size)
  }
  const html = readFileSync('index.html', 'utf8')
  assert.match(html, /apple-touch-icon".*icon-180.png/)
  for (const [, url] of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
    assert.ok(url.startsWith('./'))
    assert.ok(readFileSync(url).length > 0)
  }
})
test('all three JSON examples from the January guide work together in a simulated update', () => {
  const examples = [
    ...readFileSync('UPDATE_GUIDE.md', 'utf8').matchAll(/\x60{3}json\n([\s\S]*?)\n\x60{3}/g),
  ]
  assert.equal(examples.length, 3)
  const [operations, weather, snow] = examples.map(([, text]) => JSON.parse(text))
  const updated = optimize(validate({ ...d, operations, weather, snow }))
  assert.ok(
    updated[1].plan &&
      !updated[1].plan.path.includes('L69') &&
      !updated[1].plan.ids.includes('P399314262'),
  )
  assert.equal(updated[5].plan, null) // Friday has no link-free alternative.
  const local = optimize(update(week[4].date, { mode: 'short' }, 'weather'))[4].plan
  assert.ok(local?.short && !local.path.some((k) => d.network[k].link))
})

test('device-only pistes survive export and import without altering the map catalogue', () => {
  const state = empty()
  const id = 'P-local-a8f7'
  state.local[id] = { name: 'Eigener Hang', no: 'x', area: 'Brixen', level: 'blau', m: 560, hm: 75 }
  state.events.push({ day: 'west', id, key: 'manual:2311' })
  const saved = restore(d, JSON.parse(JSON.stringify(state)))
  const a = stats({ ...d, catalog: { ...c, ...saved.local } }, merge(saved, saved).events)
  assert.equal(a.m, 560)
  assert.equal(a.hm, 75)
  assert.equal(a.unique.size, 1)
  assert.equal(c[id], undefined)
  for (const change of [
    { name: '' },
    { area: 'Anderes Gebiet' },
    { m: -1 },
    { level: 'html' },
    { osm: ['w7'] },
  ]) {
    assert.throws(() => restore(d, { ...state, local: { [id]: { ...state.local[id], ...change } } }))
  }
})

test('operating reports reject bulk inventories and unrelated facilities', () => {
  const date = week[0].date
  for (const entry of [
    { open: Object.keys(c) },
    { closed: ['L40'] },
    { avoid: ['40a'] },
    { hours: { L45: ['10:00', '13:00'] } },
    { open: ['L20', 'L20'] },
  ]) {
    assert.throws(() => validate(update(date, entry)))
  }
  assert.doesNotThrow(() => validate(update(date, { open: ['L20'] })))
})
