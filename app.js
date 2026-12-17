import { routeDistance } from './gps/match.js'
import { Tracker } from './gps/tracker.js'
import { combine } from './gps/progress.js'
import { controls, legend, dot, lines } from './gps/layers.js'
import { trackerView, summaryGPS, editor, fix, stateLabel, numbers } from './gps/view.js'
import {
  datasets,
  segments,
  validate,
  windowFor,
  optimize,
  clock,
  minutes,
  distance,
  sum,
  links,
} from './engine.js'
import { localPiste, storageKey, migrate, restore, merge, toggle, stats } from './progress.js'
import { showMap } from './map.js'
import { icon, escape as h, badge } from './ui.js'

const $ = (s) => document.querySelector(s),
  app = $('#app')
const pages = {
  home: 'Woche',
  tour: 'Tour',
  map: 'Karte',
  tracker: 'Tracker',
  list: 'Katalog',
  stats: 'Sammler',
}
const tripNow = () =>
  new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Europe/Vienna',
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(new Date())
const options = (items, selected) =>
  items
    .map(
      ([v, label]) =>
        '<option value="' +
        h(v) +
        '" ' +
        (v === selected ? 'selected' : '') +
        '>' +
        h(label) +
        '</option>',
    )
    .join('')
const btn = (page, text, cls = '') =>
  '<button class="' + cls + '" data-page="' + page + '">' + text + '</button>'
const date = (t) => t.date.slice(-2) + '.01.' + (t.id === 'night' ? ' abends' : '')
const format = (stamp) =>
  stamp
    ? new Date(stamp).toLocaleString('de-AT', {
        dateStyle: 'short',
        timeStyle: 'short',
        timeZone: 'Europe/Vienna',
      })
    : 'Keine Meldung'
const dayLabel = (t) => date(t) + ' · ' + (t.plan && t.plan !== t.options[0] ? t.plan.label : t.title)
const metric = (n, text) => '<div><strong>' + n + '</strong><small>' + text + '</small></div>'
const bar = (n, max) =>
  '<progress value="' +
  n +
  '" max="' +
  Math.max(1, max) +
  '" aria-label="' +
  n +
  ' von ' +
  max +
  '"></progress>'
const external = (url, title) =>
  '<a target="_blank" rel="noopener noreferrer" href="' + h(url) + '">' + h(title) + ' ↗</a>'
const level = (a) => (a.level ? h(a.level) : 'Lift')
let d,
  state,
  week,
  day,
  all,
  pistes,
  map,
  page = 'home',
  mapMode = 'day',
  focus = null,
  huts = true,
  kind = 'P',
  q = '',
  area = '',
  diff = '',
  seen = '',
  scope = 'all',
  notice = '',
  warning = '',
  offline = false,
  registration,
  refreshing = false
const completed = (s) => combined.some((e) => e.key === s.key)
const count = (t) => t.plan?.steps.filter(completed).length || 0
const today = (t) => t.date === tripNow().slice(0, 10)
let timer
function toast(text) {
  $('#toast').textContent = text
  $('#toast').hidden = false
  clearTimeout(timer)
  timer = setTimeout(() => ($('#toast').hidden = true), 2600)
}
function alertStatus() {
  $('#alert').innerHTML =
    (warning ? '<p>' + h(warning) + '</p>' : '') + (notice ? '<p>' + h(notice) + '</p>' : '')
  $('#status').textContent =
    (navigator.onLine ? (offline ? 'Offline bereit' : 'Status') : 'Offline') + ' ›'
}
function persist() {
  if (warning.startsWith('Speicher nicht')) {
    alertStatus()
    return
  }
  try {
    localStorage.setItem(storageKey, JSON.stringify(state))
    warning = ''
  } catch {
    warning = 'Speichern fehlgeschlagen. Jetzt im Sammler exportieren.'
  }
  alertStatus()
}
function plan() {
  // Private extensions are never written to the public data snapshot.
  for (const id of Object.keys(d.catalog)) if (id.startsWith('P-local-')) delete d.catalog[id]
  Object.assign(d.catalog, state.local)
  week = optimize(d, state.choices)
  day =
    week.find((t) => t.id === day?.id) ||
    week.find((t) => today(t) && (t.id !== 'south' || tripNow().slice(-5) < '17:00')) ||
    week[1]
  pistes = Object.keys(d.catalog).filter((k) => k[0] === 'P')
  collect()
}
function selectDay() {
  return (
    '<select aria-label="Tour wählen" id="day">' +
    options(
      week.map((t) => [t.id, dayLabel(t)]),
      day.id,
    ) +
    '</select>'
  )
}
function tiles() {
  return week
    .map(
      (t) =>
        '<button class="tile" data-tour="' +
        t.id +
        '" style="--day:' +
        t.color +
        '"><span class="date">' +
        ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'][new Date(t.date + 'T12:00Z').getUTCDay()] +
        '<b>' +
        t.date.slice(-2) +
        '</b></span><span class="grow"><small>' +
        h(t.tag) +
        (today(t) ? ' · Heute' : '') +
        '</small><strong>' +
        h(t.plan && t.plan !== t.options[0] ? t.plan.label : t.title) +
        '</strong><small>' +
        (t.plan
          ? h(t.start) +
            ' – ' +
            clock(t.plan.at) +
            ' · ' +
            distance(t.plan.m) +
            ' · ' +
            count(t) +
            '/' +
            t.plan.steps.length
          : 'Pausiert · Status prüfen') +
        '</small>' +
        bar(count(t), t.plan?.steps.length || 1) +
        '</span>' +
        icon('next') +
        '</button>',
    )
    .join('')
}
function summary(t) {
  const o = t.plan
  return o
    ? '<div class="metrics">' +
        metric(distance(o.m), 'Abfahrt') +
        metric('~' + o.hm, 'Höhenmeter') +
        metric(o.ids.length, 'Pisten') +
        '</div>'
    : ''
}
function home() {
  const unique = new Set(week.flatMap((t) => t.plan?.ids || []))
  return (
    '<div class="hero"><small>04. – 09. JANUAR 2027</small><h1>Deine<br>Skiwoche</h1><p>Hopfgarten im Brixental</p></div><div class="dashboard"><div><section class="feature"><div class="row"><small class="tag">' +
    (today(day) ? 'Heute' : date(day)) +
    ' · ' +
    h(day.tag) +
    '</small>' +
    btn('map', icon('map') + ' Karte', 'ghost') +
    '</div><h2>' +
    h(day.plan && day.plan !== day.options[0] ? day.plan.label : day.title) +
    '</h2><p>' +
    (day.plan
      ? h(day.start) + ' – ' + clock(day.plan.at) + ' · ab ' + h(day.base)
      : 'Ausgesetzt · Bedingungen prüfen') +
    '</p>' +
    summary(day) +
    btn('tour', (count(day) ? 'Tour fortsetzen' : 'Tour ansehen') + icon('arrow'), 'primary wide') +
    '</section><button class="collection" data-page="stats">' +
    icon('stats') +
    '<span class="grow"><strong>' +
    all.unique.size +
    ' von ' +
    pistes.length +
    ' gesammelt</strong>' +
    bar(all.unique.size, pistes.length) +
    '<small>' +
    unique.size +
    ' verschiedene Pisten im Wochenplan</small></span>' +
    icon('next') +
    '</button>' +
    btn('info', icon('clock') + ' Betriebsdaten & Offline-Status ' + icon('next'), 'wide white') +
    '<p class="muted">Unabhängige Reiseplanung · Alle Zeiten geschätzt. Betrieb, Wetter und Rückwege täglich vor Ort prüfen.</p></div><div><h2 class="section-title">Dein Programm</h2>' +
    tiles() +
    '</div></div>'
  )
}
function freshLabel(name) {
  return '<span data-freshness="' + name + '">' + freshness(name) + '</span>'
}
function freshness(name) {
  const obj = d[name]
  if (!obj.updated) return 'Kein Stand'
  return (
    (Date.now() - Date.parse(obj.updated) > (name === 'operations' ? 6 : 24) * 3600000
      ? 'Veraltet · '
      : 'Stand ') + format(obj.updated)
  )
}
function conditions(t) {
  const date = t.date,
    op = d.operations.days[date],
    w = d.weather.days[date],
    s = d.snow.days[date]
  const data = (name, row, info) =>
    row
      ? '<p>' +
        h(info) +
        ' ' +
        h(row.note) +
        '</p><small>' +
        freshLabel(name) +
        ' · ' +
        external(d[name].source, 'Quelle') +
        '</small>'
      : ''
  return (
    '<section><h3>Bergbericht · ' +
    date.slice(-2) +
    '.01.</h3>' +
    (op
      ? data(
          'operations',
          op,
          [
            op.closed?.length
              ? 'Gesperrt · ' +
                op.closed
                  .map((id) =>
                    d.catalog[id] ? [d.catalog[id].no, d.catalog[id].name].join(' ') : links[id],
                  )
                  .join(', ')
              : '',
            op.avoid?.length ? 'Gesperrte Etappen · ' + op.avoid.join(', ') : '',
            op.night === false ? 'Kein Nachtbetrieb' : op.night ? 'Nachtski gemeldet' : '',
          ]
            .filter(Boolean)
            .join(' · ') || 'Betriebsmeldung',
        )
      : '<p>Keine Betriebsmeldung für diesen Tag. Nur Planzeiten. Vor Ort prüfen.</p>') +
    data(
      'weather',
      w,
      [
        w?.tempC != null ? w.tempC + ' °C' : '',
        w?.windKmh != null ? 'Wind ' + w.windKmh + ' km/h' : '',
        { good: 'Gute Sicht', limited: 'Eingeschränkte Sicht', poor: 'Schlechte Sicht' }[w?.visibility],
      ]
        .filter(Boolean)
        .join(' · '),
    ) +
    data(
      'snow',
      s,
      [
        ['Tal', s?.valleyCm],
        ['Berg', s?.mountainCm],
        ['Neu', s?.freshCm],
      ]
        .filter(([, v]) => v != null)
        .map(([k, v]) => k + ' ' + v + ' cm')
        .join(' · '),
    ) +
    '<p>' +
    external('https://www.skiwelt.at/de/liftstatus.html', 'Lifte') +
    ' · ' +
    external('https://www.skiwelt.at/de/pistenstatus.html', 'Pisten') +
    ' · ' +
    external('https://www.skiwelt.at/de/verbindungen.html', 'Verbindungen') +
    ' · ' +
    external('https://www.skiwelt.at/de/wetter.html', 'Wetter') +
    '</p></section>'
  )
}
function route() {
  const t = day,
    o = t.plan
  const alternatives =
    '<details class="box" ' +
    (!o ? 'open' : '') +
    '><summary>Varianten & Abkürzungen</summary><p>Jede Wahl berechnet den Wochenplan neu. Häkchen bleiben an der jeweiligen Etappe.</p>' +
    t.options
      .map(
        (x, i) =>
          '<div class="option"><strong>' +
          h(x.label) +
          '</strong><small>' +
          distance(x.m) +
          ' · bis ca. ' +
          clock(x.at) +
          ' · ' +
          x.ids.length +
          ' Pisten</small><p>' +
          x.steps
            .map((s) => (s.id ? (s.k.startsWith('L') ? '↑' : '') + h(d.catalog[s.id].no) : 'Weg'))
            .join(' › ') +
          '</p>' +
          (x.expert
            ? '<p class="warn">Optional schwarz · ' +
              h(t.black) +
              ' Alternative: ' +
              h(
                t.possible.find((p) => !p.expert)?.label ||
                  t.options.find((p) => !p.bad.length && !p.expert)?.label ||
                  'auslassen',
              ) +
              '</p>'
            : '') +
          (x.bad.length
            ? '<p class="warn">' + h(x.bad[0]) + '</p>'
            : '<button data-choice="' +
              i +
              '" ' +
              (o === x ? 'disabled' : '') +
              '>' +
              (o === x ? 'Aktiv' : 'Variante wählen') +
              '</button>') +
          '</div>',
      )
      .join('') +
    '<button data-choice="-1">Automatische Wochenplanung</button></details>'
  const top =
    selectDay() +
    '<section><div class="row"><small class="tag">' +
    h(t.tag) +
    '</small>' +
    btn('map', icon('map') + ' Karte', 'ghost') +
    '</div><h1>' +
    h(o && o !== t.options[0] ? o.label : t.title) +
    '</h1>'
  if (!o)
    return (
      top +
      '<p class="warn">Tour ausgesetzt. Keine passende offene Variante mit Rückweg im Zeitfenster.</p></section>' +
      conditions(t) +
      alternatives
    )
  const next = o.steps.find((s) => !completed(s))
  // Always show consecutive steps, especially when two lifts connect.
  const pending = o.steps.filter((s) => !completed(s))
  const limit = Math.max(
    0,
    ...['P', 'L'].map((type) => pending.findIndex((s) => s.id?.startsWith(type))),
  )
  const upcoming = pending
    .slice(0, limit + 1)
    .map(
      (s) =>
        '<span><small>' +
        clock(s.at) +
        ' · Schritt ' +
        (s.i + 1) +
        '</small>' +
        (s.id ? badge(d.catalog[s.id]) : '') +
        ' ' +
        h((d.catalog[s.id] || d.network[s.k]).name) +
        (s === next
          ? '<small>→ ' + h(d.network[s.k].end) + ' · spätestens ' + clock(s.latest) + '</small>'
          : '') +
        '</span>',
    )
    .join('')
  const late = today(t) && next && minutes(tripNow().slice(-5)) > next.latest
  const op = d.operations.days[t.date]
  const hoursAt = t.id === 'night' ? op?.nightHours : op?.hours
  const steps = o.steps
    .map((s) => {
      const e = d.network[s.k],
        a = d.catalog[s.id] || e,
        ok = completed(s)
      return (
        '<li id="leg' +
        s.i +
        '" class="' +
        (ok ? 'done ' : '') +
        (s === next ? 'now' : '') +
        '"><button class="step" data-step="' +
        s.i +
        '" aria-pressed="' +
        ok +
        '"><span class="check">' +
        (ok ? icon('check') : s.i + 1) +
        '</span><span class="grow"><small>' +
        clock(s.at) +
        ' · ca. ' +
        s.dur +
        ' min · ' +
        (s.id ? level(a) : 'Verbindung') +
        (combined.some((e) => e.key === s.key && e.gps) ? ' · GPS' : '') +
        (op?.open?.includes(s.id) ? ' · als offen gemeldet' : '') +
        '</small><strong>' +
        (s.id ? badge(a) : '') +
        ' ' +
        h(a.name) +
        '</strong><small>→ ' +
        h(e.end) +
        (s.close
          ? (hoursAt?.[s.id]
              ? ' · gemeldeter Schluss '
              : t.id === 'night'
                ? ' · Nachtplan bis '
                : ' · Plangrenze ') + clock(s.close)
          : ' · ~' + distance(s.m)) +
        '</small></span></button>' +
        (s.gap >= 90
          ? '<p>Die Kartenlinien haben hier ca. ' +
            Math.round(s.gap / 10) * 10 +
            ' m Abstand. Nur dem ausgeschilderten Übergang folgen.</p>'
          : '') +
        (e.hint ? '<p>' + h(e.hint) + '</p>' : '') +
        '<div class="stepfoot"><small>Spätestens ' +
        clock(s.latest) +
        '</small><button class="ghost" data-locate="' +
        s.i +
        '">' +
        icon('map') +
        ' Karte</button></div>' +
        (s.rest
          ? '<div class="pause">' +
            icon('hut') +
            ' ' +
            clock(s.at + s.dur) +
            ' · ' +
            s.rest.minutes +
            ' min · ' +
            h(d.catalog[s.rest.hut].name) +
            '</div>'
          : '') +
        '</li>'
      )
    })
    .join('')
  return (
    top +
    '<p>' +
    h(o === t.options[0] ? o.label : 'Variante') +
    ' · ' +
    h(t.base) +
    '<br>' +
    h(t.start) +
    ' – ca. ' +
    clock(o.at) +
    ' · zurück bis ' +
    h(t.by) +
    '</p>' +
    summary(t) +
    '<small>OSM-Schätzung inkl. Teilstücken, ohne Lifte. Zeiten mit Warte- und Wechselpuffer. Plangrenzen sind eigene Zeitlimits. Betriebszeiten vor dem Start prüfen.</small>' +
    (o.expert ? '<p class="warn">Schwarz gewählt. ' + h(t.black) + '</p>' : '') +
    '</section>' +
    '<section class="next"><div class="row"><strong>' +
    (next ? 'Als Nächstes' : 'Tour geschafft') +
    '</strong><span>' +
    count(t) +
    ' / ' +
    o.steps.length +
    '</span></div>' +
    bar(count(t), o.steps.length) +
    (next
      ? '<div class="upcoming">' +
        upcoming +
        '</div>' +
        '<p class="warn" id="late" ' +
        (late ? '' : 'hidden') +
        '>Zeitgrenze überschritten. Rückweg vor Ort klären.</p>' +
        '<button class="primary wide" data-step="' +
        next.i +
        '">' +
        icon('check') +
        ' Schritt ' +
        (next.i + 1) +
        ' abhaken</button>'
      : '') +
    '</section>' +
    '<div class="warn"><strong>' +
    (!op ? 'Keine Live-Freigabe' : freshLabel('operations')) +
    '</strong> · ' +
    (t.id === 'night' && !op?.night ? 'Nachtski vor Ort bestätigen. ' : '') +
    'Schilder und Sperren gehen vor. ' +
    external('https://www.skiwelt.at/de/liftstatus.html', 'Betriebszeiten prüfen') +
    ' ' +
    (t.options[0].bad.length
      ? 'Geänderter Plan · ' +
        h(t.options[0].bad[0]) +
        '. Nur offene Abschnitte verwenden. Bei Unsicherheit am Einstieg bleiben, Rückfahrt mit dem Personal klären. '
      : '') +
    (t.options[0].bad.length
      ? '<details><summary>Hinweise zur regulären Runde</summary>' + h(t.rescue) + '</details>'
      : h(t.rescue)) +
    '</div>' +
    (op || d.weather.days[t.date] || d.snow.days[t.date] ? conditions(t) : '') +
    '<section><h3>Vor dem Start</h3><p>' +
    h(t.brief) +
    '</p><small>Startzeit an der Bahn. Transfer separat einplanen. Hüttenöffnung prüfen.</small></section>' +
    alternatives +
    '<div class="row"><h2>Etappen</h2>' +
    (next ? '<button data-jump="' + next.i + '">Zum nächsten ↓</button>' : '') +
    '</div><ol>' +
    steps +
    '</ol>' +
    (op || d.weather.days[t.date] || d.snow.days[t.date] ? '' : conditions(t))
  )
}
function mapView() {
  const e = day.plan?.steps.find((s) => s.key === focus)
  return (
    selectDay() +
    controls() +
    '<div class="switch">' +
    [
      ['day', 'Tour'],
      ['week', 'Woche'],
      ['all', 'Gebiet'],
      ['coverage', 'Gefahren'],
    ]
      .map(
        ([m, n]) =>
          '<button aria-pressed="' + (mapMode === m) + '" data-mode="' + m + '">' + n + '</button>',
      )
      .join('') +
    '</div><div id="map" aria-label="Interaktive SkiWelt-Karte"></div><small class="credit">' +
    external('https://www.openstreetmap.org/copyright', '© OpenStreetMap · ODbL') +
    ' · Copernicus DEM · ' +
    external('https://leafletjs.com', 'Leaflet') +
    '</small>' +
    legend() +
    (mapMode === 'day' && day.plan
      ? '<select id="focus" aria-label="Etappe zentrieren">' +
        options(
          [
            ['', 'Alle Etappen'],
            ...day.plan.steps.map((s) => [
              s.key,
              s.i +
                1 +
                '. ' +
                (d.catalog[s.id]?.name || d.network[s.k].name) +
                ' → ' +
                d.network[s.k].end,
            ]),
          ],
          e?.key || '',
        ) +
        '</select>'
      : '') +
    '<section>' +
    (focus && d.catalog[focus] ? '<strong>' + h(d.catalog[focus].name) + '</strong>' : '') +
    '<div class="row"><button id="huts" aria-pressed="' +
    huts +
    '">' +
    icon('hut') +
    (huts ? ' Hütten an' : ' Hütten aus') +
    '</button>' +
    btn('tour', 'Zur Tour ' + icon('next')) +
    '</div><p>' +
    (mapMode === 'day'
      ? day.plan
        ? '<b style="color:' + day.color + '">━ Tagesroute</b> · Grün erledigt · Zahlen = Schritte'
        : 'Tour ausgesetzt'
      : mapMode === 'week'
        ? week.map((t) => '<b style="color:' + t.color + '">━ ' + date(t) + '</b>').join(' ')
        : mapMode === 'all'
          ? '<b class="blau">Blau</b> <b class="rot">Rot</b> <b class="schwarz">Schwarz</b> <b class="Skiroute">Skiroute</b>'
          : 'Grün gefahren · Violett noch nicht gefahren · ' + all.unique.size + '/' + pistes.length) +
    ' · Gestrichelt = Lifte</p><small>Für alle Nummern und Hütten hineinzoomen. OSM-Teilverläufe, Lücken an Übergängen. Keine Navigation. Nur markierten, offenen Pisten folgen.</small><p>' +
    external('https://map.skiwelt.at/de/', 'Betreiberkarte') +
    '</p></section>'
  )
}
const normalize = (s) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/ß/g, 'ss')
function listView() {
  const areas = [...new Set(pistes.map((id) => d.catalog[id].area))]
  return (
    '<h1>Katalog</h1><small>Auswahl aus ' +
    external('https://www.openstreetmap.org/copyright', '© OpenStreetMap-Mitwirkende · ODbL') +
    '. Nummern und Farben vor Ort prüfen.</small><div class="switch">' +
    [
      ['P', 'Pisten'],
      ['L', 'Lifte'],
      ['H', 'Hütten'],
    ]
      .map(
        ([k, n]) =>
          '<button data-kind="' + k + '" aria-pressed="' + (k === kind) + '">' + n + '</button>',
      )
      .join('') +
    '</div><label>Einträge für ' +
    selectDay() +
    '</label><input id="q" type="search" aria-label="Suche" placeholder="Nummer, Name oder Ort" value="' +
    h(q) +
    '"><div class="row"><select id="area" aria-label="Gebiet">' +
    options([['', 'Alle Gebiete'], ...areas.map((x) => [x, x])], area) +
    '</select>' +
    (kind === 'P'
      ? '<select id="diff" aria-label="Schwierigkeit">' +
        options(
          [
            ['', 'Alle Farben'],
            ...['blau', 'rot', 'schwarz', 'Skiroute', 'unbekannt'].map((x) => [x, x]),
          ],
          diff,
        ) +
        '</select>'
      : '') +
    '</div>' +
    (kind === 'P'
      ? '<select id="seen" aria-label="Fortschritt">' +
        options(
          [
            ['', 'Alle Pisten'],
            ['yes', 'Gefahren'],
            ['no', 'Noch offen'],
          ],
          seen,
        ) +
        '</select><small>+ erfasst eine Fahrt zum angezeigten Tag. Bei Touren genügt das Häkchen.</small>' +
        '<details class="box" id="own"><summary>Fehlende Piste ergänzen</summary><p>Eigene Beobachtung nur auf diesem Gerät speichern. Zuerst nach Name und Nummer suchen.</p>' +
        '<form id="new-piste"><label>Gebiet<select name="area">' +
        options(
          areas.map((x) => [x, x]),
          area,
        ) +
        '</select></label>' +
        '<label>Nummer (optional)<input name="no" maxlength="15"></label><label>Name<input name="name" maxlength="100" required></label>' +
        '<label>Schwierigkeit<select name="level">' +
        options(
          ['unbekannt', 'blau', 'rot', 'schwarz', 'Skiroute'].map((x) => [x, x]),
          diff || 'unbekannt',
        ) +
        '</select></label>' +
        '<label>Länge in m (optional)<input type="number" inputmode="numeric" name="m" min="1" max="50000"></label>' +
        '<label>Höhenmeter (optional)<input type="number" inputmode="numeric" name="hm" min="1" max="50000"></label>' +
        '<button class="primary wide">In Katalog aufnehmen</button></form></details>'
      : '') +
    '<div id="results"></div>'
  )
}
function results() {
  const entries = Object.entries(d.catalog)
    .filter(
      ([id, a]) =>
        id[0] === kind &&
        (!area || a.area === area) &&
        (kind !== 'P' ||
          ((!diff || diff === a.level) && (!seen || all.unique.has(id) === (seen === 'yes')))) &&
        normalize([a.no, a.name, a.area, id].join(' ')).includes(normalize(q)),
    )
    .sort(([, a], [, b]) => (a.no || 'zz').localeCompare(b.no || 'zz', 'de', { numeric: true }))
  const op = d.operations.days[day.date]
  $('#results').innerHTML =
    '<p>' +
    entries.length +
    ' Treffer</p>' +
    entries
      .map(([id, a]) => {
        const log = combined.filter((e) => e.id === id && e.day === day.id)
        const n = combined.filter((e) => e.id === id).length
        const times = kind === 'L' ? windowFor(d, day, id) : null
        const status = op?.closed?.includes(id)
          ? 'Gesperrt'
          : op?.open?.includes(id)
            ? 'Offen gemeldet · ' + freshLabel('operations')
            : 'Status unbekannt'
        return (
          '<article class="box" id="' +
          id +
          '"><div class="row"><div class="grow"><small>' +
          h(a.area) +
          ' · ' +
          (a.osm ? id : 'Nur auf diesem Gerät') +
          '</small><strong>' +
          (kind === 'H' ? icon('hut') : badge(a)) +
          ' ' +
          h(a.name) +
          '</strong><small>' +
          (kind === 'H'
            ? ''
            : level(a) +
              ' · ' +
              (a.m ? (a.osm ? '≈ ' : '') + a.m + ' m' : 'Länge fehlt') +
              ' · ' +
              (a.hm || '–') +
              ' Hm') +
          '</small></div>' +
          (kind === 'P'
            ? '<button data-add="' +
              id +
              '" aria-label="Fahrt hinzufügen ' +
              id +
              '">' +
              icon('plus') +
              '</button>'
            : '') +
          '</div>' +
          (kind === 'L'
            ? '<p>' +
              (times
                ? ((day.id === 'night' ? op?.nightHours : op?.hours)?.[id]
                    ? 'Gemeldet · '
                    : day.id === 'night'
                      ? 'Nachtplan · '
                      : 'Eigenes Planfenster · ') + times.join(' – ')
                : 'Keine bestätigte Zeit') +
              ' · ' +
              external('https://www.skiwelt.at/de/liftstatus.html', 'Betrieb prüfen') +
              '</p>'
            : '') +
          (a.note ? '<p>' + h(a.note) + '</p>' : '') +
          '<small>' +
          status +
          (n
            ? ' · ' +
              n +
              ' Einträge, davon ' +
              log.length +
              ' hier · ' +
              log.filter((e) => e.gps).length +
              ' GPS'
            : '') +
          '</small><div class="row">' +
          (d.geo[id]
            ? '<button class="ghost" data-find="' + id + '">' + icon('map') + ' Karte</button>'
            : '<small>Verlauf fehlt</small>') +
          (log.length
            ? '<button data-remove="' +
              h(log.at(-1).key) +
              '" aria-label="Letzten Eintrag entfernen">' +
              icon('minus') +
              ' Fahrt</button>'
            : '') +
          (a.osm
            ? external(
                'https://www.openstreetmap.org/' +
                  (a.osm[0][0] === 'n' ? 'node/' : 'way/') +
                  a.osm[0].slice(1),
                'OSM',
              )
            : n
              ? ''
              : '<button data-forget="' + id + '">Piste löschen</button>') +
          '</div></article>'
        )
      })
      .join('')
}
function collection() {
  const events = combined.filter(
    (e) =>
      scope === 'all' || e.day === scope || (scope === 'wed' && ['south', 'night'].includes(e.day)),
  )
  const a = stats(d, events),
    areas = [...new Set(pistes.map((id) => d.catalog[id].area))]
  return (
    '<h1>Pisten-Sammler</h1><select id="scope" aria-label="Statistik für">' +
    options(
      [
        ['all', 'Gesamte Reise'],
        ['wed', '06.01. · Tag und Abend'],
        ...week.map((t) => [t.id, dayLabel(t)]),
        ['old', 'Frühere Einträge'],
      ],
      scope,
    ) +
    '</select><section><span class="tag">Dein Katalog · inkl. eigener Pisten</span><h2>' +
    a.unique.size +
    ' / ' +
    pistes.length +
    ' · ' +
    ((a.unique.size / pistes.length) * 100).toFixed(1).replace('.', ',') +
    ' %</h2>' +
    bar(a.unique.size, pistes.length) +
    '<div class="metrics">' +
    metric(a.runs, 'Abfahrten') +
    metric(a.rides, 'Pistenfahrten') +
    metric(a.repeats, 'Wiederholt') +
    metric(distance(a.m), 'Gesamt') +
    metric(distance(a.once), 'Einzigartig') +
    metric(a.hm, 'Höhenmeter') +
    '</div><p>' +
    Object.entries(a.levels)
      .map(([k, n]) => '<b class="' + k + '">' + k + ' ' + n + '</b>')
      .join(' ') +
    '</p><details><summary>Wie wird gezählt?</summary><p>Eine Abfahrt umfasst alle abgehakten Pisten zwischen zwei Liften. Jede Pisten-ID darin zählt einmal als Pistenfahrt, auch bei Teilstrecken. Manuelle Einträge sind jeweils eigene Abfahrten. Wiederholungen = Pistenfahrten minus verschiedene IDs.</p><p>Touren nutzen geschätzte OSM-Teilstücke, manuelle Einträge die hinterlegten Werte. Eine OSM-Linie kann nur ein Teilstück sein. Einmalig zählen vollständige IDs vor Teilstücken, identische Kartensegmente nur einmal. Fehlende Längen: ' +
    a.unknown +
    ', fehlende Höhen: ' +
    a.missingHeight +
    '. Kilometer und Höhen aus Katalog und Plan. GPS-Messwerte im Tracker.</p></details>' +
    btn('list', icon('plus') + ' Piste eintragen', 'primary wide') +
    '</section><section><h2>Nach Gebiet</h2>' +
    areas
      .map((area) => {
        const ids = pistes.filter((k) => d.catalog[k].area === area),
          n = ids.filter((k) => a.unique.has(k)).length
        return (
          '<div class="row"><strong>' +
          h(area) +
          '</strong><small>' +
          n +
          '/' +
          ids.length +
          ' · ' +
          Math.round((n / ids.length) * 100) +
          ' %</small></div>' +
          bar(n, ids.length)
        )
      })
      .join('') +
    '</section><details class="box" id="log"><summary>Fahrten & Korrekturen (' +
    events.length +
    ')</summary>' +
    [...events]
      .reverse()
      .map(
        (e) =>
          '<div class="row option"><span>' +
          (e.day === 'old' ? 'Alt' : date(week.find((t) => t.id === e.day))) +
          (e.gps ? (e.corrected ? ' · GPS korrigiert · ' : ' · GPS · ') : ' · Manuell · ') +
          h((d.catalog[e.id]?.no || '') + ' ' + (d.catalog[e.id]?.name || 'Skiweg')) +
          '</span><button aria-label="Eintrag entfernen" data-remove="' +
          h(e.key) +
          '">' +
          icon('minus') +
          '</button></div>',
      )
      .join('') +
    '</details><details class="box"><summary>Fortschritt je Tour</summary>' +
    tiles() +
    '</details>' +
    '<section><h2>Datensicherung</h2><p>Manuelle Einträge auf diesem Gerät. GPS-Daten separat im Tracker sichern. Vor einem Update oder dem Wechsel zur Home-App als Datei sichern.</p><button class="wide" id="export">Fortschritt exportieren</button><label class="file">Sicherung importieren<input type="file" id="import" accept=".json,application/json"></label><small>Import ergänzt neue Einträge. Gleiche Schlüssel zählen nur einmal.</small></section>' +
    '<details class="box"><summary>Notizen & Altbestand</summary><p>Freie Einträge und frühere Orts-Häkchen bleiben ohne Kilometer erhalten.</p><form id="note"><input required maxlength="140" placeholder="Freie Notiz" aria-label="Freie Notiz"><button>Hinzufügen</button></form>' +
    state.notes
      .map(
        (s, i) => '<div class="row">' + h(s) + '<button data-delete="' + i + '">Löschen</button></div>',
      )
      .join('') +
    Object.entries(state.done)
      .filter(([, v]) => v)
      .map(([k]) => '<p>✓ ' + h(k) + '</p>')
      .join('') +
    '</details>'
  )
}
function info() {
  return (
    '<h1>Am Berg</h1>' +
    selectDay() +
    conditions(day) +
    '<section><h2>Offline & Updates</h2><p id="cache">' +
    (offline
      ? 'App und Grunddaten gespeichert.'
      : 'Offline-Speicherung wird geprüft oder ist nicht verfügbar.') +
    '</p><p>Tourenstand ' +
    format(d.tours.revision) +
    '</p>' +
    ['operations', 'weather', 'snow']
      .map((k, i) => '<p>' + ['Betrieb', 'Wetter', 'Schnee'][i] + ' · ' + freshLabel(k) + '</p>')
      .join('') +
    '<button class="wide" id="refresh">Jetzt aktualisieren</button><p>Einmal online in Safari öffnen. Teilen → Zum Home-Bildschirm → Als Web-App öffnen. Auch dort erstmals online laden und auf „Offline bereit“ warten. Wenn nötig im Sammler die Sicherung importieren.</p><p>Externe Links benötigen Internet. Keine laufende Live-Überwachung. Beschilderung, Betriebspersonal und Lawinenhinweise beachten.</p></section>' +
    '<section><h2>Direkt zur SkiWelt</h2>' +
    [
      ['https://www.skiwelt.at/schneebericht.pdf', 'Schnee & Verbindungen'],
      ['https://www.skiwelt.at/', 'Wetter und Webcams'],
      ['https://skimap.skiwelt.at/de/suche.html', 'Offizielle Suche'],
      ['https://map.skiwelt.at/de/', 'Pistenplan'],
      ['https://www.skiwelt.at/de/nachtskifahren-in-soell.html', 'Nachtski Söll'],
      [
        'https://b2b.skiwelt.at/media/Informationsbroschuere-fuer-Gruppen-und-Reisebueros-.pdf#page=7',
        'Originale SkiWelt Tour',
      ],
    ]
      .map((x) => '<p>' + external(...x) + '</p>')
      .join('') +
    '</section><section><h2>Über die App</h2><p>Unabhängige Reise-App · 1.1. GPS und Bewegung werden auf dem Gerät verarbeitet. Kein externes Tracking. Standort nur nach Aktivierung, Bewegungssensor optional. GPS-Daten im Tracker exportieren oder löschen. Der Tourenplan ist öffentlich. Deine Sammlung bleibt in diesem Browser. Kein Angebot der Bergbahnen. Abdeckung bezieht sich auf Katalogeinträge, nicht Flächen.</p><p>Offener Katalog und Karte aus ' +
    external('https://www.openstreetmap.org/copyright', '© OpenStreetMap-Mitwirkende, ODbL') +
    ' (15.12.2026). ' +
    external('https://opendatacommons.org/licenses/odbl/1-0/', 'ODbL 1.0') +
    ' · ' +
    external('https://github.com/WilhelmOttoKlaus/skiwelt-explorer/tree/main/data', 'Kartendaten') +
    '. Eigene Planzeiten, einzelne Hinweise nach SkiWelt. Darstellung mit Leaflet. Relief und Höhenmodell · produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved.</p>' +
    external(
      'https://github.com/WilhelmOttoKlaus/skiwelt-explorer/blob/main/SOURCES.md',
      'Daten, Grenzen & Lizenzen',
    ) +
    '</section>'
  )
}
let tracker,
  combined = [],
  gpsScope = 'day'
function collect() {
  combined = combine(d, week, state.events, tracker?.records || [])
  all = stats(d, combined)
}
function gpsUpdate(full = false, changed = false) {
  if (!tracker || !week) return
  if (changed) {
    const before = combined.map((e) => e.key).join('|')
    collect()
    if (['tour', 'stats', 'home'].includes(page) && before !== combined.map((e) => e.key).join('|'))
      full = true
    if ($('#gpsStats')) {
      const days =
        gpsScope === 'all'
          ? week
          : gpsScope === 'wed'
            ? week.filter((x) => ['night', 'south'].includes(x.id))
            : [day]
      $('#gpsStats').innerHTML = summaryGPS(
        d,
        tracker.records.filter((r) => days.some((x) => x.id === r.day)),
        days,
        combined,
      )
    }
  }
  if (full) collect()
  if (full) {
    const open = Array.from(document.querySelectorAll('details[open][id]'), (el) => el.id)
    const center = map?.getCenter(),
      zoom = map?.getZoom()
    render()
    if (map && center && !tracker.follow) map.setView(center, zoom)
    for (const id of open) if (document.getElementById(id)) document.getElementById(id).open = true
    return
  }
  const indicator = $('#gpsIndicator')
  if (indicator) {
    indicator.hidden = !tracker.current && !tracker.warning
    indicator.textContent =
      tracker.warning ||
      (tracker.current
        ? stateLabel(tracker) + ' · ' + date(week.find((x) => x.id === tracker.current.day)) + ' ›'
        : '')
    indicator.classList.toggle(
      'recording',
      tracker.active && !tracker.stale && !tracker.error && !tracker.warning,
    )
  }
  if ($('#gpsFix')) $('#gpsFix').innerHTML = fix(tracker)
  if ($('#gpsState')) $('#gpsState').textContent = stateLabel(tracker)
  if ($('#gpsNumbers')) $('#gpsNumbers').innerHTML = numbers(tracker)
  if ($('#gpsSensors'))
    $('#gpsSensors').textContent =
      (tracker.wake
        ? tracker.sentinel
          ? 'Bildschirm bleibt wach. '
          : 'Wachhalten derzeit nicht aktiv. '
        : '') +
      (tracker.motion
        ? Date.now() - tracker.sample < 2500
          ? 'Bewegungssignal verfügbar.'
          : 'Warte auf Sensor. '
        : '')
  if (map) {
    if (changed)
      lines(
        map,
        tracker.records.filter((r) => r.day === day.id),
      )
    dot(map, tracker)
    const p = tracker.position
    const offset = $('[data-gps="offset"]')
    offset.setAttribute('aria-pressed', String(!!tracker.offset))
    offset.textContent = 'Abstand · ' + (tracker.offset ? 'an' : 'aus')
    const good = p && tracker.offset && day.plan && p.a <= 20 && Date.now() - p.t < 15000
    if (!good || map.routeDay !== day.id) map.far = null
    if (good && map.offsetFix !== p) {
      const dist = routeDistance(
        day.plan.steps.flatMap((x) => segments(d, d.network[x.k])),
        p.pos,
      )
      map.routeDay = day.id
      map.offsetFix = p
      if (dist > 200) {
        if (!map.far || p.t - map.far.last > 15000) map.far = { start: p.t, count: 0 }
        map.far.count++
        map.far.last = p.t
      } else map.far = null
    }
    $('#gpsOffset').textContent =
      map.far?.count >= 3 && p.t - map.far.start >= 10000
        ? 'Über 200 m Abstand zur geplanten Kartenlinie. Karte kann Lücken haben.'
        : ''
    $('[data-gps="follow"]').setAttribute('aria-pressed', String(tracker.follow))
  }
}
async function gpsAction(b) {
  const t = tracker
  const [action, id, start] = b.dataset.gps.split('/')
  const r = t.records.find((r) => r.id === id)
  const s = r?.result.sections.find((x) => x.start === +start)
  switch (action) {
    case 'current':
      day = week.find((x) => x.id === t.current.day)
      gpsScope = 'day'
      go('tracker')
      break
    case 'start':
      gpsScope = 'day'
      t.start(day.id)
      break
    case 'pause':
      t.pause()
      break
    case 'resume':
      t.resume()
      break
    case 'finish':
      if (confirm('Aufzeichnung beenden und auswerten?')) t.pause(true)
      break
    case 'wake':
      t.wake = !t.wake
      if (t.wake) t.lock()
      else t.release()
      render()
      break
    case 'motion':
      if (t.motion) t.motionOff()
      else await t.motionOn()
      render()
      break
    case 'locate':
      t.center = true
      t.locate()
      break
    case 'offset':
      t.offset = !t.offset
      break
    case 'follow':
      t.follow = !t.follow
      t.center = t.follow
      if (t.follow) t.locate()
      break
    case 'fit':
      t.center = t.follow = false
      if (map.trackBounds.isValid()) map.fitBounds(map.trackBounds, { padding: [22, 22], maxZoom: 16 })
      else toast('Keine GPS-Strecke für diese Tour.')
      break
    case 'off':
      t.stop()
      break
    case 'scope':
      gpsScope = id
      render()
      break
    case 'backup':
      t.export()
      break
    case 'gpx':
      t.export(id)
      break
    case 'json':
      t.export(id, true)
      break
    case 'delete':
    case 'erase':
      if (
        confirm(
          (id ? 'Diese Aufzeichnung' : 'Alle GPS-Aufzeichnungen') +
            ' mit Zuordnungen löschen? Manuelle Häkchen bleiben.',
        )
      )
        await t.remove(id)
      break
    case 'accept':
      t.edit(r, s, s.candidate)
      break
    case 'edit':
      b.closest('.gpsItem').querySelector('.editor').innerHTML = editor(d, s, id + '/' + start)
      break
    case 'assign':
      t.edit(r, s, b.parentElement.querySelector('select').value)
      break
    case 'reset':
      t.edit(r, s, 'auto')
      break
  }
  gpsUpdate()
}
function removeGps(e) {
  const [id, start] = e.gps.split('/')
  const r = tracker.records.find((x) => x.id === id)
  if (r.status !== 'done') return toast('GPS-Fahrten nach dem Beenden korrigieren.')
  const s = r.result.sections.find((x) => x.start === +start)
  if (confirm('GPS-Zuordnung entfernen? Die gemessene Spur und manuelle Einträge bleiben.'))
    tracker.edit(r, s, s.kind)
}

function render() {
  map?.remove()
  map = null
  $('#nav').innerHTML = Object.entries(pages)
    .map(
      ([k, v]) =>
        '<button data-page="' +
        k +
        '" aria-current="' +
        (page === k ? 'page' : 'false') +
        '">' +
        icon(k) +
        v +
        '</button>',
    )
    .join('')
  app.innerHTML = {
    home,
    tour: route,
    list: listView,
    stats: collection,
    map: mapView,
    tracker: () => trackerView(tracker, d, day, week, selectDay, combined, gpsScope),
    info,
  }[page]()
  if (page === 'list') results()
  if (page === 'map') {
    map = showMap(d, week, day, mapMode, all, combined, focus, huts)
    map.on('dragstart', () => {
      tracker.follow = tracker.center = false
      gpsUpdate()
    })
    lines(
      map,
      tracker.records.filter((r) => r.day === day.id),
    )
  }
  gpsUpdate()
  alertStatus()
}
function go(next, keep = false) {
  page = next
  render()
  if (!keep) window.scrollTo(0, 0)
}
function change(msg) {
  persist()
  collect()
  if (page === 'list') results()
  else {
    const open = $('#log')?.open
    render()
    if (open) $('#log').open = true
  }
  if (msg) toast(msg)
}
function choose(index) {
  if (index < 0) delete state.choices[day.id]
  else {
    const o = day.options[index]
    if (
      o.bad.length ||
      (o.expert && !confirm('Schwarze Zusatzrunde wählen? Nur bei guter Sicht und Freigabe.'))
    )
      return
    state.choices[day.id] = o.label
  }
  persist()
  plan()
  go('tour')
}
function exportData() {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([JSON.stringify(state)], { type: 'application/json' }))
  a.download = 'skiwelt-' + tripNow().slice(0, 10) + '.json'
  document.body.append(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(a.href), 60000)
}
document.addEventListener('click', (event) => {
  const b = event.target.closest('button')
  if (!b || !state) return
  const x = b.dataset
  if (x.gps) {
    gpsAction(b).catch((err) => toast(err.message || 'GPS-Aktion fehlgeschlagen.'))
    return
  }
  if (x.page) {
    if (x.page === 'tracker' && tracker.current) {
      day = week.find((t) => t.id === tracker.current.day)
      gpsScope = 'day'
    } else if (x.page === 'tracker' && gpsScope === 'wed' && !['south', 'night'].includes(day.id))
      gpsScope = 'day'
    if (page === 'stats' && x.page === 'list') {
      kind = 'P'
      q = area = diff = seen = ''
      day = week.find((t) => t.id === scope) || day
    }
    focus = null
    if (x.page === 'map') mapMode = 'day'
    go(x.page)
  } else if (x.tour) {
    day = week.find((t) => t.id === x.tour)
    go('tour')
  } else if (x.step != null) {
    const step = day.plan.steps[x.step],
      was = completed(step),
      pos = b.closest('li')?.getBoundingClientRect().top
    const auto = combined.find((e) => e.key === step.key && e.gps)
    if (auto) return removeGps(auto)
    toggle(state, day, step)
    change(was ? 'Etappe zurückgenommen' : 'Etappe abgehakt')
    if (pos != null) window.scrollBy(0, $('#leg' + x.step).getBoundingClientRect().top - pos)
  } else if (x.jump) $('#leg' + x.jump).scrollIntoView({ block: 'center' })
  else if (x.choice != null) choose(+x.choice)
  else if (x.mode) {
    mapMode = x.mode
    focus = null
    render()
  } else if (x.locate != null || x.find) {
    focus = x.find || day.plan.steps[x.locate].key
    mapMode = x.find ? 'all' : 'day'
    go('map')
  } else if (b.id === 'huts') {
    huts = !huts
    const center = map.getCenter(),
      zoom = map.getZoom()
    render()
    map.setView(center, zoom)
  } else if (x.kind) {
    kind = x.kind
    render()
  } else if (x.forget && state.local[x.forget] && !state.events.some((e) => e.id === x.forget)) {
    if (!confirm('Diese eigene Piste aus dem Katalog entfernen?')) return
    delete state.local[x.forget]
    plan()
    change('Eigene Piste entfernt')
  } else if (x.add) {
    if (
      combined.some((e) => e.id === x.add && e.day === day.id) &&
      !confirm('Eine weitere vollständige Abfahrt eintragen?')
    )
      return
    state.events.push({
      id: x.add,
      ...(combined.some((e) => e.gps && e.id === x.add && e.day === day.id) && { extra: true }),
      key: 'manual:' + crypto.randomUUID(),
      day: day.id,
    })
    change('Eingetragen für ' + date(day))
  } else if (x.remove) {
    const auto = combined.find((e) => e.key === x.remove && e.gps)
    if (auto) return removeGps(auto)
    state.events = state.events.filter((e) => e.key !== x.remove)
    change('Eintrag entfernt')
  } else if (x.delete != null) {
    state.notes.splice(x.delete, 1)
    change()
  } else if (b.id === 'export') exportData()
  else if (b.id === 'refresh') refresh(true)
})
document.addEventListener('submit', (e) => {
  e.preventDefault()
  if (e.target.id === 'new-piste') {
    const a = Object.fromEntries(new FormData(e.target))
    a.name = a.name.trim()
    a.no = a.no.trim()
    a.m = a.m ? Number(a.m) : null
    a.hm = a.hm ? Number(a.hm) : null
    const id = 'P-local-' + crypto.randomUUID()
    if (!localPiste(id, a, d)) return toast('Angaben prüfen.')
    if (
      pistes.some(
        (k) =>
          d.catalog[k].area === a.area &&
          normalize(d.catalog[k].name) === normalize(a.name) &&
          d.catalog[k].no === a.no,
      )
    )
      return toast('Schon im Katalog.')
    state.local[id] = a
    q = a.name
    diff = seen = area = ''
    plan()
    persist()
    render()
    toast('Ergänzt. Fahrt mit + eintragen.')
    return
  }
  const n = e.target.querySelector('input').value.trim()
  if (n && !state.notes.includes(n)) {
    state.notes.push(n)
    change('Notiz gespeichert')
  }
})
document.addEventListener('input', (e) => {
  if (e.target.id === 'q') {
    q = e.target.value
    results()
  }
})
document.addEventListener('change', async (e) => {
  const { id, value, files } = e.target
  if (id === 'gpsImport' && files[0]) {
    try {
      const added = await tracker.import(files[0], day.id)
      if (!added.length) return toast('Bereits vorhanden oder zeitliche Überschneidung.')
      day = week.find((x) => x.id === added.at(-1).day)
      gpsScope = 'day'
      gpsUpdate(true)
      toast(added.length + ' Aufzeichnung(en) importiert.')
      window.scrollTo(0, 0)
    } catch {
      toast('Import fehlgeschlagen. GPS-Datei, Zeitstempel und Speicher prüfen.')
    } finally {
      e.target.value = ''
    }
  }
  if (id === 'day') {
    gpsScope = 'day'
    day = week.find((t) => t.id === value)
    focus = null
    render()
  }
  if (id === 'scope') {
    scope = value
    render()
  }
  if (id === 'area' || id === 'diff' || id === 'seen') {
    if (id === 'area') area = value
    if (id === 'diff') diff = value
    if (id === 'seen') seen = value
    results()
  }
  if (id === 'focus') {
    focus = value
    render()
  }
  if (id === 'import' && files[0]) {
    try {
      if (files[0].size > 5000000) throw Error()
      const imported = restore(d, JSON.parse(await files[0].text()))
      state = merge(state, imported)
      plan()
      change('Sicherung übernommen')
    } catch {
      toast('Ungültige Sicherung. Datei prüfen.')
    }
  }
})
const dynamic = ['tours', 'operations', 'weather', 'snow']
const snapshot = 'skiwelt-data-open-1'
async function load(keys, live = false) {
  const rows = await Promise.all(
    keys.map(async (k) => {
      const r = await fetch('./data/' + k + '.json' + (live ? '?fresh' : ''), {
        cache: 'no-store',
        signal: AbortSignal.timeout(12000),
      })
      if (!r.ok) throw Error(k)
      return [k, await r.json()]
    }),
  )
  return Object.fromEntries(rows)
}
async function refresh(report = false) {
  if (refreshing) return
  refreshing = true
  try {
    registration?.update().catch(() => {})
    const pack = await load(dynamic, true)
    for (const name of dynamic.slice(1)) {
      if (
        d[name].updated &&
        (!pack[name].updated || Date.parse(pack[name].updated) < Date.parse(d[name].updated))
      )
        throw Error('Ältere Meldung')
    }
    const next = validate({ ...d, ...pack })
    if (Date.parse(next.tours.revision) < Date.parse(d.tours.revision)) throw Error('Stand')
    const changed = dynamic.some((k) => JSON.stringify(next[k]) !== JSON.stringify(d[k]))
    if (changed) {
      // Validate derived timelines before making the whole pack available offline.
      optimize(next, state.choices)
      localStorage.setItem(snapshot, JSON.stringify(pack))
      d = next
      plan()
      notice = 'Daten aktualisiert. Bitte Tour, Sperren und Häkchen prüfen.'
      focus = null
      render()
    } else if (report) {
      notice = ''
      alertStatus()
      toast('Daten sind auf dem letzten veröffentlichten Stand.')
    }
  } catch {
    if (report || navigator.onLine) {
      notice = 'Aktualisierung nicht möglich. Letzter gültiger Stand bleibt aktiv.'
      alertStatus()
    }
  } finally {
    refreshing = false
  }
}
function updateClock() {
  const hint = $('#late')
  if (hint) {
    const next = day.plan.steps.find((s) => !completed(s))
    hint.hidden = !(today(day) && next && minutes(tripNow().slice(-5)) > next.latest)
  }
  for (const stamp of document.querySelectorAll('[data-freshness]')) {
    stamp.textContent = freshness(stamp.dataset.freshness)
  }
}
function worker() {
  if (!('serviceWorker' in navigator)) return
  const previous = navigator.serviceWorker.controller
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (previous && navigator.serviceWorker.controller !== previous) {
      if (warning || tracker.current || tracker.warning) {
        notice = 'Neue Version verfügbar. Erst Fortschritt sichern, dann neu öffnen.'
        alertStatus()
      } else location.reload()
    }
  })
  navigator.serviceWorker
    .register('./sw.js', { updateViaCache: 'none' })
    .then(async (r) => {
      registration = r
      await navigator.serviceWorker.ready
      offline = (await caches.keys()).some((k) => k.startsWith('skiwelt-app-'))
      if ($('#cache') && offline) $('#cache').textContent = 'App und Grunddaten gespeichert.'
      alertStatus()
    })
    .catch(() => {
      notice = 'Offline-Installation nicht verfügbar.'
      alertStatus()
    })
}
async function start() {
  const base = await load(datasets.filter((k) => !dynamic.includes(k)))
  let published
  try {
    published = validate({ ...base, ...(await load(dynamic)) })
  } catch {
    notice = 'Aktuelle Daten ungültig. Gesicherten Stand prüfen.'
  }
  d = published
  try {
    const saved = JSON.parse(localStorage.getItem(snapshot))
    if (saved && (!d || Date.parse(saved.tours.revision) >= Date.parse(d.tours.revision)))
      d = validate({ ...base, ...saved })
  } catch {
    notice = 'Lokaler Datenstand nicht lesbar. Grunddaten aktiv.'
  }
  if (!d) throw Error('Datenstand fehlt')
  // Also keep the last good bundle from a first online installation.
  if (published && d === published) {
    try {
      localStorage.setItem(snapshot, JSON.stringify(Object.fromEntries(dynamic.map((k) => [k, d[k]]))))
    } catch {
      notice = 'Offline-Datenstand konnte nicht gesichert werden.'
    }
  }
  try {
    const raw = localStorage.getItem(storageKey)
    state = raw
      ? restore(d, JSON.parse(raw))
      : migrate(d, {
          done: JSON.parse(localStorage.getItem('skiwelt-progress') || '{}'),
          pistes: JSON.parse(localStorage.getItem('skiwelt-pistes') || '[]'),
        })
  } catch {
    warning = 'Speicher nicht lesbar. Bestand vor neuen Einträgen sichern.'
    state = migrate(d, { done: {}, pistes: [] })
  }
  tracker = new Tracker(d, gpsUpdate)
  await tracker.init()
  plan()
  if (tracker.current) day = week.find((t) => t.id === tracker.current.day)
  render()
  worker()
  if (navigator.onLine) refresh()
  window.addEventListener('online', () => {
    alertStatus()
    refresh()
  })
  window.addEventListener('offline', alertStatus)
  setInterval(updateClock, 30000)
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
      updateClock()
      alertStatus()
      if (navigator.onLine) refresh()
    }
  })
  window.addEventListener('storage', (e) => {
    if (e.key === storageKey && e.newValue) {
      try {
        state = restore(d, JSON.parse(e.newValue))
        plan()
        render()
      } catch {
        toast('Speicherstand prüfen')
      }
    }
  })
  setInterval(() => {
    if (!document.hidden && navigator.onLine) refresh()
  }, 30 * 60000)
}
start().catch((e) => {
  console.error(e)
  app.innerHTML =
    '<section>Daten nicht verfügbar. Bitte online neu laden. <button id="retry">Erneut versuchen</button></section>'
  $('#retry').addEventListener('click', () => location.reload())
})
