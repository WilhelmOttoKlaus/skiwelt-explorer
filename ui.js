export const escape = (s) =>
  String(s ?? '').replace(
    /[<>"'&]/g,
    (k) => ({ '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;', '&': '&amp;' })[k],
  )
const paths = {
  tracker: 'M3 12a9 9 0 1 1 18 0 9 9 0 0 1-18 0ZM15.5 8.5l-2 5-5 2 2-5 5-2Z',
  home: 'M3 19 10 5l4 8 3-5 5 11H3Zm5-10 2 3 2-3',
  tour: 'M5 7a2 2 0 1 1 0-4 2 2 0 0 1 0 4Zm0 0v2a3 3 0 0 0 3 3h8a3 3 0 0 1 3 3v2m0 4a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z',
  map: 'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2V5Zm6-2v16m6-14v16',
  list: 'M9 5h12M9 12h12M9 19h12M3 5h1M3 12h1M3 19h1',
  stats: 'M4 20v-7h4v7H4Zm6 0V4h4v16h-4Zm6 0V9h4v11h-4Z',
  arrow: 'M5 12h14m-6-6 6 6-6 6',
  next: 'm9 6 6 6-6 6',
  check: 'm4 12 5 5L20 6',
  lift: 'M2 7 22 2M12 5v5M6 10h12q3 0 3 4v3q0 4-4 4H7q-4 0-4-4v-3q0-4 3-4ZM3 16h18m-9-6v6',
  down: 'm4 4 16 16M8 20h12V8',
  hut: 'M2 11 12 3l10 8M5 9v12h14V9m-9 12v-7h4v7',
  clock: 'M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18Zm0 4v6l4 2',
  moon: 'M20 14A9 9 0 0 1 10 3a9 9 0 1 0 10 11Z',
  plus: 'M4 12h16M12 4v16',
  minus: 'M4 12h16',
  flag: 'M5 22V3h14l-3 5 3 5H5',
}
export function icon(name) {
  return (
    '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="' +
    paths[name] +
    '"/></svg>'
  )
}
export const badge = (a) =>
  '<b class="badge ' +
  (a.level || '') +
  '">' +
  (a.level ? escape(a.no || '–') : icon('lift') + escape(a.no)) +
  '</b>'
