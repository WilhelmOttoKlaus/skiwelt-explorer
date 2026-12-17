import { kinds, moving, summarize, limit } from './analysis.js'
import { metres } from './match.js'
import { colors } from './layers.js'
import { escape as h, icon } from '../ui.js'
import { distance } from '../engine.js'

const fmt = (n) => n.toFixed(1).replace('.', ',')
const duration = (s) =>
  [Math.floor(s / 3600), Math.floor((s % 3600) / 60), Math.floor(s % 60)]
    .map((n) => String(n).padStart(2, '0'))
    .join(':')
const clock = new Intl.DateTimeFormat('de-AT', { timeZone: 'Europe/Vienna', timeStyle: 'medium' })
const time = (t) => clock.format(t)
const stamp = (t) =>
  new Date(t).toLocaleDateString('de-AT', {
    timeZone: 'Europe/Vienna',
    day: '2-digit',
    month: '2-digit',
  }) +
  ' ' +
  time(t)
const label = (d, id) => (id ? h((d.catalog[id]?.no || '') + ' ' + (d.catalog[id]?.name || id)) : '')
const button = (key, title, cls = '') => `<button class="${cls}" data-gps="${key}">${title}</button>`
const metric = (value, name) => `<div><strong>${value}</strong><small>${name}</small></div>`
const confidence = ['Nicht eindeutig erkannt', 'Wahrscheinlich erkannt', 'Sicher erkannt']
export function stateLabel(t) {
  const s = t.current?.status
  return t.active
    ? t.stale || t.error
      ? 'Unterbrochen'
      : !t.position
        ? 'Aktiv · GPS-Suche'
        : 'Aufzeichnung aktiv'
    : s === 'paused'
      ? 'Pausiert'
      : s === 'interrupted'
        ? 'Unterbrochen'
        : t.records.length
          ? 'Beendet'
          : 'Bereit'
}
export function fix(t) {
  const p = t.position
  const old = p && Date.now() - p.t > limit
  const outside = p && (p.pos[0] < 12.12 || p.pos[0] > 12.36 || p.pos[1] < 47.34 || p.pos[1] > 47.58)
  const bad = old || p?.a > 35
  return `${p ? `<div class="gpsRead"><b>${bad || p.z == null ? '–' : Math.round(p.z)} m</b><b>${bad || p.s == null ? '–' : fmt(p.s * 3.6)} km/h</b><b>±${Math.ceil(p.a)} m</b><span>${time(p.t)}</span></div>` : ''}
 ${t.error || old || outside ? `<small class="gpsAlert">${h(t.error || (old ? 'Position veraltet. Warte auf GPS.' : 'Außerhalb der lokalen Gebietskarte.'))}</small>` : !p && t.watch != null ? '<small>Suche GPS-Signal …</small>' : ''}
 ${t.preview ? button('off', 'Standort ausschalten', 'ghost') : ''}`
}
function panel(t, day) {
  const r = t.current,
    active = t.active
  return `<section class="gpsPanel">
 <div class="row"><span class="tag" id="gpsState">${stateLabel(t)}</span><button class="ghost" data-page="map">${icon('map')} Karte</button></div>
 <div id="gpsNumbers">${numbers(t)}</div>
 ${
   r
     ? `<div class="row">${button(active ? 'pause' : 'resume', active ? 'Aufzeichnung pausieren' : 'Aufzeichnung fortsetzen', 'primary grow')}${button('finish', 'Skitag beenden', 'gpsEnd')}</div>`
     : !t.db
       ? '<small class="gpsAlert">Aufzeichnung ohne verfügbaren GPS-Speicher deaktiviert.</small>'
       : button(
           'start',
           day.id === 'night' ? 'Nachtskifahren starten' : 'Skitag starten',
           'primary wide',
         )
 }
 <div id="gpsFix">${fix(t)}</div>
 ${
   active
     ? `<button class="wide" data-gps="wake" aria-pressed="${t.wake}" ${navigator.wakeLock ? '' : 'disabled'}>Display wach halten · ${!navigator.wakeLock ? 'nicht verfügbar' : t.wake ? 'an' : 'aus'}</button>
 <small id="gpsSensors"></small>
 ${window.DeviceMotionEvent ? button('motion', 'Bewegungssensor · ' + (t.motion ? 'an' : 'aus'), 'ghost') : ''}`
     : ''
 }
 <small>iPhone entsperrt und App sichtbar lassen. Bei App-Wechsel oder Sperre entstehen Lücken. GPS und Display brauchen viel Akku.</small></section>`
}
export function numbers(t) {
  if (!t.current) return ''
  const r = t.current,
    s = r.result.stats
  return `<div class="gpsMini">${metric(duration(Math.max(0, Date.now() - r.start) / 1000), 'Seit Start')}${metric(distance(s.lengths.ski), 'Abfahrt')}${metric(s.runs, 'Fahrten')}</div>`
}
function chart(result, key) {
  const data = []
  const altitude = key === 'z'
  const pts = result.points
  let low = Infinity,
    high = -Infinity
  const start = result.start,
    range = Math.max(1, result.end - start)
  // Retain breaks even when decimating long traces for the phone screen.
  let cut = true,
    last = -2
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i],
      a = pts[i - 1]
    const gap = !a || p.cut || p.t - a.t > limit
    const y = altitude ? p.z : gap ? null : (3600 * metres(p.pos, a.pos)) / (p.t - a.t)
    if (gap || y == null) cut = true
    if (y == null || (!altitude && y > 151.2)) continue
    const x = ((p.t - start) * 320) / range
    low = Math.min(low, y)
    high = Math.max(high, y)
    if (!cut && x - last < 0.45 && i < pts.length - 1) continue
    data.push([cut ? 'M' : 'L', x.toFixed(1), y])
    last = x
    cut = false
  }
  if (data.length < 2)
    return (
      '<p>Zu wenige Messwerte für ' +
      (altitude ? 'das Höhenprofil.' : 'den Geschwindigkeitsverlauf.') +
      '</p>'
    )
  const path = data
    .map(([m, x, y]) => m + x + ' ' + (74 - (68 * (y - low)) / Math.max(1, high - low)).toFixed(1))
    .join('')
  return `<div class="row"><strong>${altitude ? 'Höhenprofil' : 'Tempo · alle Wege'}</strong><small>${Math.round(low)}–${Math.round(high)} ${altitude ? 'm' : 'km/h'}</small></div>
 <svg class="gpsChart" viewBox="0 0 320 80" role="img" aria-label="Messwerte im Zeitverlauf"><path d="M0 6H320 M0 40H320 M0 74H320" stroke="#d4e4ea" stroke-dasharray="3 3"/><path d="${path}" fill="none" stroke="${altitude ? colors.ski : colors.lift}" stroke-width="2.2" stroke-linejoin="round"/></svg>`
}
export function summaryGPS(d, records, days, events) {
  const s = summarize(records.map((r) => r.result))
  const { lengths: l, times } = s
  const ids = Object.keys(s.ids)
  const pistes = ids.filter((id) => id[0] === 'P'),
    lifts = ids.filter((id) => id[0] === 'L')
  const areas = [...new Set(ids.map((id) => d.catalog[id]?.area))].filter(Boolean)
  const parts = [
    ['ski', times.ski, 'Abfahrt'],
    ['lift', times.lift, 'Lift'],
    ['stop', s.pauses, 'Pause'],
    ['other', times.walk + times.other + times.transfer + times.wait, 'Weitere'],
    ['gap', times.gap, 'Lücke'],
  ]
  const steps = days.flatMap((day) => day.plan?.steps || [])
  const done = steps.filter((step) => events.some((e) => e.key === step.key))
  const planned = days.reduce((n, day) => n + (day.plan?.m || 0), 0)
  const list = (items, name) =>
    `<h3>${name} · ${items.length}</h3>${items.map((id) => `<p class="row"><span>${label(d, id)}${records.some((r) => r.result.stats.ids[id] && !days.find((day) => day.id === r.day)?.plan?.steps.some((x) => x.id === id)) ? '<small>Außerplanmäßig</small>' : ''}</span><b>${s.ids[id]}×</b></p>`).join('') || '<small>Noch keine Zuordnung</small>'}`
  return `<section class="gpsSummary"><span class="tag">GPS · ${records.length} ${records.length === 1 ? 'Aufzeichnung' : 'Aufzeichnungen'}</span>
 <h2>${distance(l.ski)} <span>bergab</span></h2>
 <div class="gpsMini">${metric(s.missing && s.down === 0 ? '–' : Math.round(s.down) + ' m', 'Abfahrtshöhe')}${metric(s.runs, 'Abfahrten')}${metric(s.lifts, 'Liftfahrten')}</div>
 <div class="gpsStack">${parts.map(([k, n]) => `<i style="width:${(100 * n) / (s.duration || 1)}%;background:${colors[k]}"></i>`).join('')}</div>
 ${parts
   .filter(([, n], i) => n || i < 3)
   .map(
     ([k, n, name]) =>
       `<div class="row"><span><i class="gpsKey" style="background:${colors[k]}"></i>${name}</span><b>${duration(n)}</b></div>`,
   )
   .join('')}
 <p class="row"><b>Gesamtdauer</b><b>${duration(s.duration)}</b></p>
 ${s.gaps || s.filtered || s.missing ? `<p class="gpsAlert">${s.gaps ? 'Unvollständig · ' + duration(s.gaps) + ' Messlücken. ' : ''}${s.filtered ? s.filtered + ' Punkte ausgefiltert. ' : ''}${s.missing ? 'Höhenwerte lückenhaft.' : ''}</p>` : ''}
 <div class="gpsMini">${metric(distance(s.total), 'Gesamt')}${metric(s.missing && !s.up ? '–' : Math.round(s.up) + ' m', 'Aufstieg')}${metric(distance(l.lift), 'Im Lift')}
 ${metric(s.peak ? fmt(s.peak) : '–', 'Max. km/h')}${metric(s.runs ? fmt(s.average) : '–', 'Ø km/h')}${metric(distance(l.walk), 'Zu Fuß')}</div>
 <small>Tempo bergab · geschätzte GPS-Werte. Transfer ${distance(l.transfer)}, unklar ${distance(l.other)}. Pausen enthalten Stillstand und manuelle Pause.</small></section>
 <section><h2>Plan & Spur</h2><strong>${distance(planned)} geplant · ${distance(l.ski)} GPS</strong><progress value="${done.length}" max="${steps.length || 1}"></progress><small>${done.length} / ${steps.length} Etappen inkl. manueller Häkchen · Plan aus Katalogwerten</small>
 <p>${h(areas.join(' · ') || 'Gebiet noch offen')}</p>
 ${list(pistes, 'Pisten')}${list(lifts, 'Lifte')}
 <small>${pistes.length} von ${Object.keys(d.geo).filter((id) => id[0] === 'P').length} Kartenpisten in diesen Spuren</small>
 <button class="ghost" data-page="stats">Entdeckte Pisten im Sammler ${icon('next')}</button></section>`
}
function review(d, r, s) {
  const ref = r.id + '/' + s.start
  const title = label(d, s.id || (!s.edited && s.candidate))
  const possible = !s.edited && s.confidence === 1
  const name = s.candidate?.startsWith('H') && !s.edited ? 'Mögliche Hüttenpause' : kinds[s.kind]
  return `<div class="gpsItem">
 <small>${time(s.start)} – ${time(s.end)} · ${duration(s.seconds)}${s.m ? ' · ' + Math.round(s.m) + ' m' : ''}</small>
 <strong>${name}${title && (s.id || s.confidence > 0) ? ' · ' + title + (s.id ? '' : '?') : ''}</strong>
 <small>${s.edited ? 'Manuell korrigiert' : s.kind === 'wait' ? 'Keine Strecke gezählt' : s.kind === 'pause' ? 'Manuelle Pause' : s.kind === 'gap' && !s.candidate ? 'Keine Strecke gezählt' : confidence[s.confidence]}${s.partial ? ' · Teilstrecke' : ''}${s.gap && s.kind !== 'gap' ? ' · GPS-Lücke' : ''}</small>
 ${r.status === 'done' && !['pause', 'wait'].includes(s.kind) ? `<div class="row">${possible ? button('accept/' + ref, 'Bestätigen') : ''}${button('edit/' + ref, 'Korrigieren', 'ghost')}${s.edited ? button('reset/' + ref, 'Automatik', 'ghost') : ''}</div><div class="editor"></div>` : ''}</div>`
}
export function editor(d, s, ref) {
  const types = s.m ? ['P', 'L'] : ['H']
  const ids = Object.keys(d.geo)
    .filter((id) => types.includes(id[0]))
    .sort((a, b) => label(d, a).localeCompare(label(d, b), 'de', { numeric: true }))
  const opts = (s.m ? moving : [s.gap ? 'gap' : 'stop'])
    .map((k) => [k, kinds[k] + ' ohne Zuordnung'])
    .concat(
      ids.map((id) => [
        id,
        (id[0] === 'P' ? 'Piste ' : id[0] === 'L' ? 'Lift ' : '') +
          label(d, id) +
          ' · ' +
          h(d.catalog[id].area),
      ]),
    )
  return `<select aria-label="Zuordnung">${opts.map(([id, n]) => `<option value="${id}" ${id === (s.id || (!s.edited && s.candidate) || s.kind) ? 'selected' : ''}>${n}</option>`).join('')}</select>${button('assign/' + ref, 'Speichern', 'wide')}`
}
function detail(d, r) {
  const v = r.result
  if (r.status !== 'done')
    return (
      '<section><small>Seit ' +
      stamp(r.start) +
      ' · Profile und Korrekturen nach dem Beenden.</small></section>'
    )
  const reviewable = v.sections.filter((s) => !s.edited && s.confidence === 1)
  return `<section id="track-${r.id}"><small>${h(r.source)} · ${stamp(r.start)} – ${time(v.end)}</small><h2>${distance(v.stats.total)} insgesamt</h2>
 ${chart(v, 'z')}${chart(v, 'v')}
 <div class="row"><small>${time(r.start)}</small><small>${time(v.end)}</small></div>
 <details id="review-${r.id}"><summary>${reviewable.length} ${reviewable.length === 1 ? 'Vorschlag' : 'Vorschläge'} prüfen</summary>${reviewable.map((s) => review(d, r, s)).join('') || '<small>Keine offenen Vorschläge.</small>'}</details>
 <details id="segments-${r.id}"><summary>Alle Abschnitte · ${v.sections.length}</summary>${v.sections.map((s) => review(d, r, s)).join('')}</details>
 ${r.status === 'done' ? `<div class="row">${button('gpx/' + r.id, 'GPX')}${button('json/' + r.id, 'JSON')}${button('delete/' + r.id, 'Löschen', 'ghost gpsEnd')}</div>` : '<small>Korrekturen und GPX nach Abschluss verfügbar.</small>'}</section>`
}
export function trackerView(t, d, day, week, selectDay, events, scope) {
  const days =
    scope === 'all'
      ? week
      : scope === 'wed'
        ? week.filter((x) => ['night', 'south'].includes(x.id))
        : [day]
  const records = t.records.filter((r) => days.some((x) => x.id === r.day))
  return `<h1>Ski-Tracker</h1>${selectDay()}${t.current && t.current.day !== day.id ? button('current', 'Zur laufenden Aufzeichnung', 'wide') : panel(t, day)}
 <div class="switch">${[['day', 'Tour'], ...(['night', 'south'].includes(day.id) ? [['wed', 'Mi gesamt']] : []), ['all', 'Urlaub']].map(([key, title]) => `<button data-gps="scope/${key}" aria-pressed="${scope === key}">${title}</button>`).join('')}</div>
 <div id="gpsResults">${
   records.length
     ? '<div id="gpsStats">' +
       summaryGPS(d, records, days, events) +
       '</div>' +
       [...records]
         .reverse()
         .map((r) => `<strong>${h(week.find((x) => x.id === r.day).title)}</strong>` + detail(d, r))
         .join('')
     : '<section><h2>Noch keine GPS-Spur</h2><p>Tour oben wählen. Für Mittwochabend separat Nachtskifahren wählen. Nur sicher erkannte Fahrten landen automatisch im Sammler.</p></section>'
 }</div>
 <section><h2>Meine GPS-Daten</h2>
 <small>Bleiben lokal. iOS kann Website-Daten löschen. In „Dateien“ unter „Auf meinem iPhone“ sichern. Sammler separat exportieren. GPX enthält Ort und Zeit, JSON zusätzlich Zuordnungen und Statistiken.</small>
 ${t.records.length ? button('backup', 'Alle als JSON sichern', 'wide') : ''}
 ${
   !t.current && t.db
     ? `<label class="file">GPX oder GPS-JSON importieren<input type="file" id="gpsImport" accept=".gpx,.json,application/gpx+xml,application/json,application/octet-stream"></label>
 <small>GPX mit Zeitstempeln (max. 48 MB) gilt für die oben gewählte Tour. JSON behält die Tage. Überschneidungen werden übersprungen.</small>
 ${t.records.length ? button('erase', 'Alle GPS-Daten löschen', 'ghost gpsEnd') : ''}`
     : '<small>Import und Löschen nur bei verfügbarer Datenbank und beendeter Aufnahme.</small>'
 }
 </section>`
}
