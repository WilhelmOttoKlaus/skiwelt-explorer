import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { validate, optimize, clock, distance, datasets, segments, minutes } from '../engine.js'
const input = Object.fromEntries(
  datasets.map((n) => [
    n,
    JSON.parse(readFileSync(new URL('../data/' + n + '.json', import.meta.url))),
  ]),
)
const d = validate(input)
const week = optimize(d)
for (const t of week) {
  console.log(
    t.id,
    t.plan?.label,
    t.plan ? clock(t.plan.at) + ' · ' + distance(t.plan.m) + ' · ' + t.plan.hm + ' Hm' : 'AUSSETZEN',
  )
  for (const o of t.options) {
    if (o.bad.length) console.log(o.label, clock(o.at), o.bad)
    for (const step of o.steps) {
      assert.ok(step.gap <= 180, 'Große Kartenlücke vor ' + step.key + ' · Übergang überprüfen')
      if (step.rest) {
        const a = segments(d, d.network[step.k]).at(-1).at(-1)
        const b = d.geo[step.rest.hut]
        assert.ok(
          b && Math.hypot((a[0] - b[0]) * 75300, (a[1] - b[1]) * 111190) < 120,
          'Hüttenlage an ' + step.key,
        )
      }
    }
  }
  if (t.plan) {
    assert.ok(!t.plan.expert && !t.plan.bad.length && t.plan.at <= minutes(t.by))
    const blocked = new Set(d.operations.days[t.date]?.closed || [])
    for (const step of t.plan.steps) {
      const edge = d.network[step.k]
      assert.ok(step.latest >= step.at && (!step.close || step.at + step.dur + 30 <= step.close))
      assert.ok(![step.id, edge.link, ...(edge.requires || [])].some((id) => blocked.has(id)))
    }
  }
  if (process.argv.includes('--steps'))
    for (const s of t.plan?.steps || []) {
      const e = d.network[s.k],
        a = d.catalog[s.id] || e
      console.log(
        clock(s.at),
        s.k,
        s.id ?? '–',
        a.no || '–',
        a.name,
        '→',
        e.end,
        'spätestens',
        clock(s.latest),
        s.close ? 'Zeitgrenze ' + clock(s.close) : '',
        s.rest ? d.catalog[s.rest.hut].name : '',
      )
    }
}
console.log(new Set(week.flatMap((t) => t.plan?.ids ?? [])).size, 'Pisten')
