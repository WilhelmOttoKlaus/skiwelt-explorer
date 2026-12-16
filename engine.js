export const datasets = [
  'catalog',
  'geo',
  'tracks',
  'network',
  'measures',
  'hours',
  'tours',
  'operations',
  'weather',
  'snow',
]
export const links = {
  HB: 'Hopfgarten – Brixen',
  HI: 'Hopfgarten – Itter',
  IS: 'Itter – Söll',
  BS: 'Brixen – Scheffau',
  SE: 'Scheffau – Ellmau',
  EG: 'Ellmau – Going',
  BW: 'Brixen – Westendorf',
  SB: 'Söll – Brixen',
}
export const slots = ['arrival', 'west', 'south', 'night', 'safari', 'east', 'departure']
export const minutes = (t) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3))
export const clock = (n) =>
  [Math.floor(n / 60), n % 60].map((i) => String(i).padStart(2, '0')).join(':')
export const distance = (m) => (m / 1000).toFixed(1).replace('.', ',') + ' km'
export const sum = (xs, f) => xs.reduce((s, x) => s + f(x), 0)
export const segments = (d, e) => (e.parts ? e.parts.map((k) => d.tracks[k]) : d.geo[e.id])
const nightLifts = ['L40', 'L45', 'L47']
const nightEdges = ['L40', 'Stöckl', 'L45', '45', '43', 'L47', '47', '40a']
const time = (t) => typeof t === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(t)
const record = (x) => x !== null && typeof x === 'object' && !Array.isArray(x)
const string = (x) => typeof x === 'string' && x.trim().length > 0
function stamp(t) {
  if (
    !string(t) ||
    !/^\d{4}-\d\d-\d\dT([01]\d|2[0-3]):[0-5]\d:[0-5]\d(\.\d+)?(Z|[+-]\d\d:\d\d)$/.test(t)
  )
    return false
  return (
    Number.isFinite(Date.parse(t)) &&
    new Date(t.slice(0, 10)).toISOString().slice(0, 10) === t.slice(0, 10)
  )
}
function sourceURL(s) {
  try {
    return string(s) && new URL(s).protocol === 'https:' && s.startsWith('https://')
  } catch {
    return false
  }
}
function check(ok, msg) {
  if (!ok) throw Error(msg)
}
function only(row, keys) {
  check(
    record(row) && Object.keys(row).every((k) => keys.includes(k)),
    'Unbekanntes Feld: ' + Object.keys(row || {}),
  )
}
function hours(pair) {
  return (
    Array.isArray(pair) && pair.length === 2 && pair.every(time) && minutes(pair[0]) < minutes(pair[1])
  )
}
export function validate(d) {
  const { tours, catalog: c, network: g } = d
  only(d.hours, ['start', 'window'])
  check(
    hours(d.hours.window) &&
      record(d.hours.start) &&
      Object.entries(d.hours.start).every(
        ([k, v]) => k.startsWith('L') && c[k] && hours([v, d.hours.window[1]]),
      ),
    'Planfenster',
  )
  only(tours, ['days', 'revision'])
  check(
    stamp(tours.revision) && Array.isArray(tours.days) && tours.days.length === 7,
    'Reisedaten fehlen',
  )
  for (const [k, e] of Object.entries(g)) {
    check(
      (!e.requires || e.requires.every((id) => c[id])) &&
        (e.id === null || c[e.id]) &&
        (!e.link || links[e.link]) &&
        segments(d, e).every((line) => line?.length >= 2),
      'Geometrie ' + k,
    )
    if (e.parts)
      check(
        e.parts.every((p) => d.measures[p]?.[0] > 0),
        'Maße ' + k,
      )
    else check(c[k]?.m > 0 && k.startsWith('L'), 'Liftlänge ' + k)
  }
  for (const [i, t] of tours.days.entries()) {
    only(t, [
      'id',
      'date',
      'title',
      'tag',
      'base',
      'start',
      'by',
      'color',
      'brief',
      'rescue',
      'black',
      'options',
      'gates',
      'minLifts',
    ])
    check(
      t.id === slots[i] &&
        t.date === '2027-01-0' + [4, 5, 6, 6, 7, 8, 9][i] &&
        hours([t.start, t.by]) &&
        /^#[a-f0-9]{6}$/i.test(t.color) &&
        [t.title, t.base, t.brief, t.tag, t.rescue].every(string),
      'Reisetag ' + i,
    )
    check(
      record(t.gates) &&
        (t.black === undefined || string(t.black)) &&
        Number.isInteger(t.minLifts) &&
        t.minLifts >= 0 &&
        Object.entries(t.gates).every(([k, v]) => Object.hasOwn(g, k) && time(v)),
      'Zeitgrenzen',
    )
    const labels = new Set()
    check(Array.isArray(t.options) && t.options.length > 0 && t.options.length <= 12, 'Variantenanzahl')
    for (const opt of t.options) {
      only(opt, ['label', 'path', 'breaks', 'expert'])
      check(
        Array.isArray(opt.path) &&
          opt.path.every(string) &&
          Array.isArray(opt.breaks) &&
          (opt.expert === undefined || typeof opt.expert === 'boolean'),
        'Variantenformat',
      )
      check(
        string(opt.label) && !labels.has(opt.label) && opt.path.length > 0 && opt.path.length <= 75,
        'Variante ' + t.id,
      )
      labels.add(opt.label)
      let node = t.base,
        black = false
      for (const k of opt.path) {
        const e = g[k]
        check(e && node === e.start, 'Anschluss ' + node + ' → ' + k + ' in ' + opt.label)
        node = e.end
        const level = c[e.id]?.level
        check(
          level !== 'Skiroute' && (t.id !== 'night' || nightEdges.includes(k)),
          'Nicht zulässig ' + k,
        )
        if (level === 'schwarz') black = true
      }
      check(
        opt.path[0].startsWith('L') && opt.path.some((k) => c[g[k].id]?.level),
        'Unvollständige Runde',
      )
      check(new Set(opt.breaks.map((b) => b.after)).size === opt.breaks.length, 'Doppelte Pause')
      for (const b of opt.breaks) only(b, ['after', 'hut', 'minutes'])
      check(node === t.base, 'Rückkehr ' + t.id)
      check(
        black === (opt.expert === true) && (!black || string(t.black)),
        'Schwarze Option ' + opt.label,
      )
      check(
        opt.breaks.every(
          (b) =>
            opt.path.includes(b.after) &&
            /^H\d+$/.test(b.hut) &&
            c[b.hut] &&
            Number.isInteger(b.minutes) &&
            b.minutes >= 5 &&
            b.minutes <= 90,
        ),
        'Pause ' + opt.label,
      )
    }
    check(
      t.options.some((o) => !o.expert),
      'Leichte Alternative fehlt',
    )
  }
  for (const key of ['operations', 'weather', 'snow']) {
    const obj = d[key]
    only(obj, ['updated', 'source', 'days'])
    check(
      record(obj.days) &&
        ((!Object.keys(obj.days).length && obj.updated === null && obj.source === null) ||
          (stamp(obj.updated) && sourceURL(obj.source))),
      key + ' Stand/Quelle',
    )
    for (const [date, r] of Object.entries(obj.days)) {
      check(
        tours.days.some((t) => t.date === date),
        date,
      )
      if (key === 'operations') {
        only(r, ['closed', 'open', 'hours', 'night', 'note', 'avoid', 'nightHours'])
        // A daily report is a set of trip exceptions. Never accept a resort-wide dump.
        const edges = new Set(),
          relevant = new Set()
        for (const t of tours.days.filter((t) => t.date === date))
          for (const option of t.options) {
            for (const k of option.path) {
              edges.add(k)
              const e = g[k]
              for (const id of [e.id, e.link, ...(e.requires || [])]) if (id) relevant.add(id)
            }
            for (const pause of option.breaks) relevant.add(pause.hut)
          }
        const valid = (id) => relevant.has(id)
        for (const a of [r.closed, r.open].filter((list) => list !== undefined))
          check(Array.isArray(a) && a.every(valid) && new Set(a).size === a.length, 'Status-ID ' + date)
        check(!r.closed?.some((id) => r.open?.includes(id)), 'Widersprüchliche Freigabe')
        check(r.night === undefined || typeof r.night === 'boolean', 'Nachtbetrieb')
        check(
          r.avoid === undefined || (Array.isArray(r.avoid) && r.avoid.every((k) => edges.has(k))),
          'Sperre am Weg',
        )
        for (const name of ['hours', 'nightHours']) {
          const map = r[name] === undefined ? {} : r[name]
          check(
            record(map) &&
              Object.entries(map).every(
                ([k, v]) =>
                  relevant.has(k) &&
                  k.startsWith('L') &&
                  hours(v) &&
                  (name === 'hours' || nightLifts.includes(k)),
              ),
            'Zeitfenster',
          )
        }
      } else {
        only(
          r,
          key === 'weather'
            ? ['note', 'windKmh', 'visibility', 'tempC', 'mode']
            : ['note', 'valleyCm', 'mountainCm', 'freshCm', 'mode'],
        )
        if (r.mode !== undefined) check(['regular', 'short', 'stop'].includes(r.mode), 'Modus')
        if (r.visibility !== undefined)
          check(['good', 'limited', 'poor'].includes(r.visibility), 'Sicht')
        for (const [k, n] of Object.entries(r))
          if (!['note', 'mode', 'visibility'].includes(k))
            check(
              Number.isFinite(n) && (k === 'tempC' ? n >= -80 && n <= 60 : n >= 0 && n <= 2000),
              'Messwert ' + k,
            )
      }
      if (r.note !== undefined) check(string(r.note), 'Hinweis')
    }
  }
  return d
}
export function windowFor(d, t, id) {
  const ops = d.operations.days[t.date]
  return t.id === 'night'
    ? (ops?.nightHours?.[id] ?? (nightLifts.includes(id) ? ['18:30', '21:30'] : null))
    : (ops?.hours?.[id] ??
        (d.network[id] ? [d.hours.start[id] ?? d.hours.window[0], d.hours.window[1]] : null))
}
// Planning assumptions, not measured rides. Includes queuing, changes and orientation.
function duration(id, item, m) {
  if (!id?.startsWith('L')) return 1 + Math.ceil(m / 300)
  const speed = ['L12', 'L18'].includes(id)
    ? 1
    : ['L8', 'L21', 'L43', 'L90', 'L100', 'L102', 'L118', 'L119'].includes(id)
      ? 2.2
      : 4.5
  return 6 + Math.ceil(item.m / (60 * speed))
}
export function schedule(d, t, o) {
  const op = d.operations.days[t.date] || {},
    w = d.weather.days[t.date] || {},
    s = d.snow.days[t.date] || {}
  const bad = [],
    night = t.id === 'night',
    steps = [],
    ids = new Set(),
    areas = new Set()
  let at = minutes(t.start),
    last = minutes(t.by),
    visits = 0,
    ride = 0,
    red = 0
  if (night && op.night === false) bad.push('Kein Nachtbetrieb')
  if ([w.mode, s.mode].includes('stop')) bad.push('Wetter- oder Schneewarnung')
  const short = [w.mode, s.mode].includes('short') || w.visibility === 'poor'
  if (short && (o.expert || o.path.some((k) => d.network[k].link)))
    bad.push('Nur lokal bei diesen Bedingungen')
  let previous
  const occurrence = {}
  for (const [i, k] of o.path.entries()) {
    const e = d.network[k],
      id = e.id,
      item = d.catalog[id] || e,
      lift = id?.startsWith('L')
    if (e.requires?.some((dep) => op.closed?.includes(dep)))
      bad.push('Anschluss gesperrt bei ' + item.name)
    const m = sum(e.parts || [], (p) => d.measures[p][0]),
      hm = sum(e.parts || [], (p) => d.measures[p][1])
    const dur = duration(id, item, m)
    if (op.closed?.includes(id) || op.avoid?.includes(k)) bad.push(item.name + ' gesperrt')
    if (e.link && op.closed?.includes(e.link)) bad.push(links[e.link] + ' gesperrt')
    let close
    if (lift) {
      ride++
      const [start, end] = windowFor(d, t, id)
      at = Math.max(at, minutes(start))
      close = minutes(end)
      if (at + dur + 30 > close) bad.push('Zeitpuffer Lift ' + item.no)
    } else if (id) {
      if (!ids.has(id) && item.level === 'rot') red++
      if (!steps.length || steps.at(-1).id !== id) visits++
      ids.add(id)
      areas.add(item.area)
    }
    if (night && k === '40a') at = Math.max(at, 19 * 60)
    if (night && at + dur > 21 * 60 + 30) bad.push('Nachtbetrieb endet')
    const count = (occurrence[k] = (occurrence[k] || 0) + 1)
    const pause = count === 1 ? o.breaks.find((b) => b.after === k) : null
    const rest = pause && !op.closed?.includes(pause.hut) ? pause : null
    // Keep discontinuities visible. This distance is not a navigable shortcut.
    let gap = 0
    for (const line of segments(d, e)) {
      if (previous)
        gap = Math.max(
          gap,
          Math.hypot((previous[0] - line[0][0]) * 75300, (previous[1] - line[0][1]) * 111190),
        )
      previous = line.at(-1)
    }
    steps.push({ k, id, i, gap, ride, key: t.id + ':' + k + ':' + count, m, hm, dur, at, close, rest })
    at += dur + (rest?.minutes || 0)
  }
  if (at > last) bad.push('Rückkehr zu spät')
  for (const step of [...steps].reverse()) {
    last -= step.rest?.minutes || 0
    if (step.close) last = Math.min(last, step.close - 30)
    last -= step.dur
    if (t.gates[step.k]) last = Math.min(last, minutes(t.gates[step.k]))
    if (last < step.at && !bad.length) bad.push('Umkehrzeit ' + step.k)
    step.latest = last
  }
  return {
    ...o,
    lifts: ride,
    steps,
    ids: [...ids],
    red,
    visits,
    areas: areas.size,
    at,
    bad: [...new Set(bad)],
    short,
    m: sum(steps, (x) => x.m),
    hm: sum(steps, (x) => x.hm),
  }
}
// One candidate per outing. Dynamic programming retains only coverage
// shared with future days, so distinct local runs do not inflate state.
export function optimize(d, locks = {}) {
  const days = d.tours.days.map((t) => {
    const options = t.options.map((o) => schedule(d, t, o))
    const safe = options.filter((o) => !o.bad.length && !o.expert)
    if (!safe.length) for (const o of options) if (o.expert) o.bad.push('Leichtere Alternative fehlt')
    const chosen = options.find((o) => o.label === locks[t.id] && !o.bad.length)
    return { ...t, options, possible: chosen ? [chosen] : safe }
  })
  let states = [{ score: 0, seen: new Set(), plans: [] }]
  for (const [i, t] of days.entries()) {
    const future = new Set(days.slice(i + 1).flatMap((t) => t.possible.flatMap((o) => o.ids)))
    const next = new Map()
    for (const prev of states)
      for (const o of t.possible.length ? t.possible : [null]) {
        const seen = new Set(prev.seen)
        let score = prev.score
        if (o) {
          const fresh = o.ids.filter((id) => !seen.has(id))
          score +=
            fresh.length * 100 +
            o.red * 4 +
            o.areas * 6 -
            (o.visits - fresh.length) * 14 -
            (o.at - minutes(t.start)) * (o.short ? 8 : 0.06)
          if (!o.short) score -= Math.max(0, t.minLifts - o.lifts) * 25
          o.ids.forEach((id) => seen.add(id))
        }
        const keep = [...seen].filter((id) => future.has(id)).sort()
        const key = keep.join()
        if (!next.has(key) || next.get(key).score < score)
          next.set(key, { score, seen: new Set(keep), plans: [...prev.plans, o] })
      }
    states = [...next.values()]
  }
  const best = states.sort((a, b) => b.score - a.score)[0]
  return days.map((t, i) => ({ ...t, plan: best.plans[i] }))
}
