import { slots, sum } from './engine.js'
export const storageKey = 'skiwelt-personal-v1'
// The previous public version stored free text, usually "area number name".
// Ambiguous legacy variants are resolved only for recognizable old descriptions.
function fromOld(pairs, text) {
  const [area, no, ...words] = text.trim().split(/\s+/)
  const byNumber = pairs.filter(([, a]) => a.area === area && a.no === no)
  const name = words.join(' ').toLowerCase()
  if (name && byNumber.length === 1 && !(area === 'Brixen' && no === '7' && name === 'umfahrung'))
    return byNumber[0][0]
  if (name && byNumber.length > 1) {
    const hints = {
      'Söll 40': ['kraftalm', 'kraftalm'],
      'Söll 47': ['hans', 'hans'],
      'Scheffau 60': ['talabfahrt s', 'abfahrt abfahrt s'],
      'Scheffau 69': ['kummerer', 'kummereralm -'],
      'Westendorf 117a': ['fleiding', 'fleiding'],
    }
    const hint = hints[area + ' ' + no]
    if (hint && name.includes(hint[0])) {
      const matches = byNumber.filter(([, a]) => a.name.toLowerCase().includes(hint[1]))
      if (matches.length === 1) return matches[0][0]
    }
  }
  const found = pairs.filter(
    ([, a]) => (a.no && a.no === text.trim()) || a.name.toLowerCase() === text.trim().toLowerCase(),
  )
  return found.length === 1 ? found[0][0] : null
}
export function localPiste(id, a, d) {
  return (
    /^P-local-[a-f0-9-]{1,48}$/.test(id) &&
    a &&
    typeof a === 'object' &&
    Object.keys(a).every((k) => ['area', 'no', 'name', 'level', 'm', 'hm'].includes(k)) &&
    ['blau', 'rot', 'schwarz', 'Skiroute', 'unbekannt'].includes(a.level) &&
    Object.values(d.catalog).some((x) => x.area === a.area && x.osm) &&
    typeof a.no === 'string' &&
    a.no.length <= 15 &&
    typeof a.name === 'string' &&
    a.name.trim().length > 0 &&
    a.name.length <= 100 &&
    [a.m, a.hm].every((x) => x === null || (Number.isInteger(x) && x > 0 && x <= 50000))
  )
}
export function migrate(d, { done, pistes }) {
  if (
    !done ||
    Array.isArray(done) ||
    typeof done !== 'object' ||
    !Object.values(done).every((x) => typeof x === 'boolean') ||
    !Array.isArray(pistes) ||
    !pistes.every((x) => typeof x === 'string')
  )
    throw Error('Altdaten')
  const result = { version: 1, done, events: [], notes: [], choices: {}, local: {} }
  const pairs = Object.entries(d.catalog).filter(([id, a]) => id.startsWith('P') && a.osm)
  for (const text of new Set(pistes)) {
    let id = fromOld(pairs, text)
    // Keep two unmatched historical checks as private, unmeasured entries only on the device.
    if (/^(Brixen 7 Umfahrung|Hopfgarten\/Itter 24b Schernthann)$/i.test(text)) {
      const [area, no, ...rest] = text.split(' ')
      id = 'P-local-' + no
      const entry = { area, no, name: rest.join(' '), level: 'unbekannt', m: null, hm: null }
      if (localPiste(id, entry, d)) result.local[id] = entry
      else id = null
    }
    if (!id) result.notes.push(text)
    else if (!result.events.some((e) => e.id === id))
      result.events.push({ id, key: 'legacy:' + id, day: 'old' })
  }
  return result
}
export function restore(d, raw) {
  if (!raw?.version) return migrate(d, raw)
  if (
    raw.version !== 1 ||
    !Array.isArray(raw.events) ||
    !Array.isArray(raw.notes) ||
    !raw.notes.every((n) => typeof n === 'string') ||
    !raw.choices ||
    typeof raw.choices !== 'object' ||
    !Object.entries(raw.choices).every(([k, l]) => slots.includes(k) && typeof l === 'string')
  )
    throw Error('Format')
  migrate(d, { done: raw.done, pistes: [] })
  const local = raw.local ?? {}
  if (
    typeof local !== 'object' ||
    Array.isArray(local) ||
    !Object.entries(local).every(([id, a]) => localPiste(id, a, d))
  )
    throw Error('Eigene Pisten')
  const keys = new Set()
  for (const e of raw.events) {
    if (typeof e.key !== 'string' || keys.has(e.key)) throw Error('Doppelt')
    keys.add(e.key)
    if (e.edge) {
      const edge = d.network[e.edge],
        bits = e.key.split(':')
      if (
        (e.replaces !== undefined && !/^manual:[a-f0-9-]+$/.test(e.replaces)) ||
        !slots.includes(e.day) ||
        !edge ||
        edge.id !== e.id ||
        bits.length !== 3 ||
        bits[0] !== e.day ||
        bits[1] !== e.edge ||
        !/^\d+$/.test(bits[2]) ||
        typeof e.run !== 'string' ||
        !e.run.startsWith(e.day + ':')
      )
        throw Error('Etappe')
    } else if (
      !(e.id?.startsWith('P-local-') ? local[e.id]?.level : d.catalog[e.id]?.level) ||
      !(
        (e.day === 'old' && e.key === 'legacy:' + e.id) ||
        (slots.includes(e.day) && /^manual:[a-f0-9-]+$/.test(e.key))
      )
    )
      throw Error('Piste')
  }
  return { ...raw, local }
}
export function merge(a, b) {
  const byKey = new Map([...b.events, ...a.events].map((e) => [e.key, e]))
  // An older export may still contain the manual record linked to a tour later.
  for (const e of byKey.values()) {
    const prior = byKey.get(e.replaces)
    if (e.edge && prior && prior.day === e.day && prior.id === e.id) byKey.delete(e.replaces)
  }
  return {
    version: 1,
    local: { ...b.local, ...a.local },
    done: { ...b.done, ...a.done },
    notes: [...new Set([...a.notes, ...b.notes])],
    events: [...byKey.values()],
    choices: { ...b.choices, ...a.choices },
  }
}
export function toggle(state, t, s) {
  const old = state.events.findIndex((e) => e.key === s.key)
  if (old !== -1) {
    state.events.splice(old, 1)
    return
  }
  // Attach an unassigned manual check to the route instead of adding it twice.
  const manual = state.events.findIndex((e) => e.day === t.id && !e.edge && e.id === s.id)
  const replaces = manual !== -1 ? state.events.splice(manual, 1)[0].key : undefined
  const run = t.plan.steps.find((x) => x.ride === s.ride).key
  state.events.push({ day: t.id, key: s.key, id: s.id, edge: s.k, run, ...(replaces && { replaces }) })
}
export function stats(d, events) {
  const unique = new Set(),
    runs = new Set(),
    rides = new Set(),
    lengths = new Map(),
    parts = new Set()
  let m = 0,
    hm = 0,
    unknown = 0,
    missingHeight = 0
  const levels = { blau: 0, rot: 0, schwarz: 0, Skiroute: 0 }
  for (const e of events) {
    const a = d.catalog[e.id]
    if (!a?.level) {
      // A physical ski link may have no catalogue ID. Count its distance, never an extra piste.
      if (e.id === null && e.edge)
        for (const key of d.network[e.edge].parts) {
          parts.add(key)
          m += d.measures[key][0]
          hm += d.measures[key][1]
        }
      continue
    }
    const p = e.edge ? d.network[e.edge].parts : null
    const length = p ? sum(p, (k) => d.measures[k][0]) : a.m
    const rise = p ? sum(p, (k) => d.measures[k][1]) : a.hm
    if (!length) unknown++
    if (!rise) missingHeight++
    m += length || 0
    hm += rise || 0
    unique.add(e.id)
    runs.add(e.run || e.key)
    const ride = (e.run || e.key) + '/' + e.id
    if (!rides.has(ride)) {
      rides.add(ride)
      levels[a.level] = (levels[a.level] || 0) + 1
    }
    if (!p) lengths.set(e.id, a.m || 0)
  }
  for (const e of events) {
    if (
      !e.edge ||
      !(e.id?.startsWith('P-local-') ? local[e.id]?.level : d.catalog[e.id]?.level) ||
      lengths.has(e.id)
    )
      continue
    for (const key of d.network[e.edge].parts) parts.add(key)
  }
  return {
    unique,
    runs: runs.size,
    rides: rides.size,
    repeats: rides.size - unique.size,
    m,
    hm,
    unknown,
    missingHeight,
    levels,
    once: sum([...lengths.values()], (x) => x) + sum([...parts], (k) => d.measures[k][0]),
  }
}
