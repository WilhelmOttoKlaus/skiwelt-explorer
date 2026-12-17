import { indexMap, metres } from './match.js'
import { analyze, limit } from './analysis.js'
import { storage } from './storage.js'
import { record, readGPX, readArchive, archive, gpx, download, valid } from './files.js'

export class Tracker {
  records = []
  position = null
  error = ''
  warning = ''
  follow = false
  wake = false
  cut = true
  watch = null
  current = null
  preview = false
  constructor(d, update) {
    this.d = d
    this.index = indexMap(d)
    this.update = update
  }
  async init() {
    try {
      this.db = await storage()
      this.records = await this.db.read()
      for (const r of this.records) {
        if (r.status !== 'done') {
          this.current = r
          if (r.status === 'active') r.status = 'interrupted'
        }
        this.calculate(r)
      }
    } catch {
      this.warning = 'GPS-Speicher nicht lesbar. Keine neue Aufnahme möglich. Website-Daten behalten.'
      this.db = null
      this.records = []
      this.current = null
    }
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) this.suspend()
      else this.returned()
    })
    window.addEventListener('pagehide', () => this.suspend())
    window.addEventListener('pageshow', (e) => {
      if (e.persisted) this.returned()
    })
    setInterval(() => {
      if (document.hidden) return
      if (this.active && Date.now() - (this.lastValid ?? this.since) > limit && !this.stale) {
        this.stale = true
        this.cut = true
        this.error = 'Empfang unterbrochen. Warte auf GPS.'
        this.update(true)
      } else if (this.current || this.position) this.update(false)
    }, 5000)
  }
  get active() {
    return this.current?.status === 'active'
  }
  calculate(r) {
    r.result = analyze(this.index, r)
    this.lastCalc = Date.now()
  }
  async save(r, append = false) {
    try {
      await this.db.save([r], append)
      if (this.warning) {
        this.warning = ''
        this.update(false)
      }
    } catch {
      this.warning = 'GPS nicht gesichert. Jetzt JSON exportieren und Speicher prüfen.'
      if (this.active) {
        this.current.status = 'interrupted'
        this.stop()
      }
      this.update(true)
    }
  }
  start(day) {
    if (this.current || !this.db) return
    const r = record(day)
    this.current = r
    this.records.push(r)
    this.resume()
  }
  resume() {
    const r = this.current
    if (!r) return
    if (r.status === 'paused') r.pauses.at(-1)[1] = Date.now()
    r.status = 'active'
    this.calculate(r)
    this.save(r)
    this.cut = true
    this.lastValid = null
    this.lastFix = null
    this.stopWatch()
    this.preview = false
    this.position = null
    this.locate()
    this.lock()
    this.update(true)
  }
  pause(finish = false) {
    const r = this.current
    if (!r) return
    const now = Math.max(Date.now(), r.points.at(-1)?.t ?? r.start)
    if (finish) {
      if (r.status === 'paused') r.pauses.at(-1)[1] = now
      r.status = 'done'
      r.end = now
      this.current = null
      this.wake = false
    } else if (r.status !== 'paused') {
      r.pauses.push([now, null])
      r.status = 'paused'
    }
    this.stop()
    this.calculate(r)
    this.save(r)
    this.update(true)
  }
  suspend() {
    this.cut = true
    this.stopWatch()
    this.release()
    if (this.current) this.save(this.current, true)
  }
  returned() {
    if (!this.active && !this.preview) return
    this.locate()
    if (this.active && Date.now() - (this.lastValid ?? this.current.start) > limit) {
      this.stale = true
      this.error = 'Empfang unterbrochen. Warte auf GPS.'
    }
    this.lock()
    this.update(true)
  }
  stopWatch() {
    this.generation = (this.generation || 0) + 1
    if (this.watch != null) navigator.geolocation?.clearWatch(this.watch)
    this.watch = null
  }
  stop() {
    this.stopWatch()
    this.release()
    this.motionOff()
    this.follow = this.preview = this.center = false
    this.position = null
    this.lastValid = null
    this.lastFix = null
    this.error = ''
  }
  locate() {
    if (this.watch != null) return
    this.since = Date.now()
    this.stale = false
    this.error = ''
    this.preview = !this.active
    const gen = this.generation
    const fail = (err) => {
      if (gen !== this.generation) return
      this.error =
        err.code === 1
          ? 'Standort verweigert. Ortungsdienste und Website-Freigabe in iOS prüfen.'
          : 'GPS nicht verfügbar. Freie Sicht suchen und erneut versuchen.'
      this.cut = true
      if (err.code === 1 || !navigator.geolocation) {
        this.stopWatch()
        this.preview = false
        if (this.active) {
          this.current.status = 'interrupted'
          this.save(this.current, true)
          this.release()
          this.motionOff()
        }
      }
      this.update(true)
    }
    try {
      this.watch = navigator.geolocation.watchPosition(
        (pos) => {
          if (gen === this.generation && !document.hidden) this.fix(pos)
        },
        fail,
        { enableHighAccuracy: true, maximumAge: 0, timeout: 20000 },
      )
    } catch {
      fail({})
    }
  }
  fix({ coords: c, timestamp }) {
    const now = Date.now(),
      t = Math.round(timestamp)
    const p = {
      t,
      pos: [c.longitude, c.latitude],
      a: c.accuracy,
      z:
        Number.isFinite(c.altitude) &&
        Math.abs(c.altitude) < 10000 &&
        (c.altitudeAccuracy == null || c.altitudeAccuracy <= 35)
          ? c.altitude
          : null,
      s: c.speed >= 0 && c.speed <= 42 ? c.speed : null,
      quiet: !!this.motion && now - this.sample < 2000 && this.still >= 8,
    }
    if (!valid(p) || t > now + 2000 || t <= (this.position?.t || 0)) return

    const old = this.lastFix
    if (
      old &&
      t > old.t &&
      t - old.t <= limit &&
      !this.cut &&
      (metres(p.pos, old.pos) * 1000) / (t - old.t) > 42
    ) {
      this.error = 'Unplausibler GPS-Sprung. Punkt wird ausgelassen.'
      this.update(false)
      return
    }
    this.position = {
      ...p,
      heading:
        p.s >= 1.8 && p.a <= 18 && Number.isFinite(c.heading) && c.heading >= 0 && c.heading < 360
          ? c.heading
          : null,
    }
    const bad = p.a > 35 || now - t > limit
    if (!bad) {
      this.lastValid = t
      this.lastFix = p
    }
    this.error = bad ? 'GPS ungenau oder veraltet. Punkt wird ausgelassen.' : ''
    const r = this.current
    if (this.active && !bad && t >= r.start && t > (r.points.at(-1)?.t || 0)) {
      const restart = this.stale
      this.stale = false
      r.points.push({ ...p, cut: this.cut })
      this.cut = false
      this.save(r, true)
      const recalc = restart || now - this.lastCalc >= 10000 || r.points.length < 3
      if (recalc) this.calculate(r)
      this.update(restart, recalc)
    } else this.update(false)
  }
  async release() {
    const lock = this.sentinel
    this.sentinel = null
    try {
      await lock?.release()
    } catch {}
  }
  async lock() {
    if (!this.wake || !this.active || document.hidden || this.sentinel || this.locking) return
    this.locking = true
    try {
      const lock = await navigator.wakeLock.request('screen')
      this.sentinel = lock
      if (!this.wake || !this.active || document.hidden) this.release()
      lock.addEventListener('release', () => {
        if (this.sentinel === lock) {
          this.sentinel = null
          this.update(false)
        }
      })
    } catch {
      this.sentinel = null
    } finally {
      this.locking = false
      this.update(false)
    }
  }
  motionOff() {
    if (this.motion) window.removeEventListener('devicemotion', this.motion)
    this.motion = null
    this.still = 0
  }
  async motionOn() {
    // User gesture only. Use a short stationary hint, never persist raw samples.
    if (!this.active) return
    if (
      window.DeviceMotionEvent?.requestPermission &&
      (await DeviceMotionEvent.requestPermission()) !== 'granted'
    )
      throw Error('Bewegungszugriff abgelehnt.')
    if (!this.active) return
    this.motionOff()
    this.motion = (e) => {
      const a = e.acceleration
      if (!a || ![a.x, a.y, a.z].every(Number.isFinite)) return
      this.sample = Date.now()
      this.still = Math.hypot(a.x, a.y, a.z) < 0.35 ? this.still + 1 : 0
    }
    window.addEventListener('devicemotion', this.motion)
  }
  async import(file, day) {
    if (!this.db || this.current) return
    if (file.size > 48000000) throw Error('Datei zu groß. Bitte einzelne Tage importieren.')
    const text = await file.text()
    if (this.current) throw Error('Aufzeichnung läuft.')
    const records = text.trimStart().startsWith('<') ? readGPX(text, day) : readArchive(text, this.d)
    const add = []
    for (const r of records) {
      if (
        [...this.records, ...add].some(
          (old) => r.id === old.id || (old.start < r.end && old.end > r.start),
        )
      )
        continue
      this.calculate(r)
      add.push(r)
    }
    if (add.length) {
      await this.db.save(add)
      this.records.push(...add)
      this.records.sort((a, b) => a.start - b.start)
    }
    return add
  }
  export(id, json = false) {
    const r = this.records.find((x) => x.id === id)
    if (r) {
      if (json)
        return download(archive([r]), 'application/json', r.day + '-' + r.id.slice(0, 6) + '.json')
      if (!r.result.points.length) throw Error('Keine gültigen Punkte.')
      download(gpx(r), 'application/gpx+xml', r.day + '-' + r.id.slice(0, 6) + '.gpx')
    } else {
      if (this.current) this.calculate(this.current)
      download(archive(this.records), 'application/json', 'gps.json')
    }
  }
  async remove(id) {
    if (this.current) return
    await this.db.remove(id)
    this.records = this.records.filter((r) => id && r.id !== id)
    if (!this.records.length) this.warning = ''
    this.stop()
    this.update(true)
  }
  edit(r, s, value) {
    if (value === 'auto') delete r.edits[s.start]
    else {
      const id = Object.hasOwn(this.d.geo, value) ? value : null
      const kind = id ? { H: 'hut', P: 'ski', L: 'lift' }[id[0]] : value
      r.edits[s.start] = { id, kind }
    }
    this.calculate(r)
    this.save(r)
    this.update(true)
  }
}
