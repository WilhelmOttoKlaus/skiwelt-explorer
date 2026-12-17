import { segments } from '../engine.js'
import { covers } from './match.js'

// Build a disposable view. Manual history, including old imports, stays independent.
export function combine(d, week, manual, records) {
  const events = manual.slice(),
    used = new Set()
  for (const r of records) {
    const steps = week.find((t) => t.id === r.day)?.plan?.steps || []
    let run = null
    for (const s of r.result.sections) {
      if (s.kind !== 'ski' && !(s.kind === 'stop' && s.seconds <= 120)) run = null
      if (!s.id || !['ski', 'lift'].includes(s.kind)) continue
      const ref = r.id + '/' + s.start
      if (s.kind === 'ski') run ??= ref
      const points = r.result.points.slice(s.i, s.j + 1)
      const step = steps.find(
        (x) => x.id === s.id && !used.has(x.key) && covers(segments(d, d.network[x.k]), points),
      )
      if (step) used.add(step.key)
      const prior =
        manual.find(
          (e) => e.day === r.day && e.id === s.id && !e.extra && !used.has(e) && e.key === step?.key,
        ) || manual.find((e) => e.day === r.day && e.id === s.id && !e.extra && !used.has(e) && !e.edge)
      if (prior) {
        used.add(prior)
        if (!step || prior.edge) continue
        events.splice(events.indexOf(prior), 1)
      }
      events.push({
        day: r.day,
        id: s.id,
        key: step?.key || 'gps:' + ref,
        edge: step?.k,
        run: run || ref,
        gps: ref,
        corrected: s.edited,
        manual: prior?.key,
      })
    }
  }
  return events
}
