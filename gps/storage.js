// One atomic transaction per fix. Only the last page is rewritten.
const size = 256
export async function storage() {
  const db = await new Promise((resolve, reject) => {
    const req = indexedDB.open('skiwelt-tracks-v1', 1)
    req.onupgradeneeded = () => {
      req.result.createObjectStore('trips', { keyPath: 'id' })
      req.result.createObjectStore('pages')
    }
    req.onsuccess = () => resolve(req.result)
    req.onerror = req.onblocked = () => reject(Error('GPS-Speicher nicht verfügbar'))
  })
  db.onversionchange = () => db.close()
  function transaction(mode, work) {
    return new Promise((resolve, reject) => {
      const tx = db.transaction(['trips', 'pages'], mode)
      tx.onabort = () => reject(tx.error || Error('Speicherfehler'))
      tx.oncomplete = () => resolve()
      try {
        work(tx.objectStore('trips'), tx.objectStore('pages'))
      } catch (e) {
        tx.abort()
        reject(e)
      }
    })
  }
  return {
    async read() {
      let rows = []
      await transaction('readonly', (trips, pages) => {
        const req = trips.getAll()
        req.onsuccess = () => {
          rows = req.result
          for (const r of rows) {
            r.points = []
            for (let n = 0; n < r.count; n += size) {
              const get = pages.get([r.id, n])
              get.onsuccess = () => r.points.push(...get.result)
            }
          }
        }
      })
      return rows.sort((a, b) => a.start - b.start)
    },
    save(records, append = false) {
      return transaction('readwrite', (trips, pages) => {
        for (const r of records) {
          const { points, result, ...meta } = r
          trips.put({ ...meta, count: points.length })
          const begin = append ? Math.max(0, Math.floor((points.length - 1) / size) * size) : 0
          for (let i = begin; i < points.length; i += size)
            pages.put(points.slice(i, i + size), [r.id, i])
        }
      })
    },
    remove(id) {
      return transaction('readwrite', (trips, pages) => {
        if (!id) {
          trips.clear()
          pages.clear()
        } else {
          trips.delete(id)
          pages.delete(IDBKeyRange.bound([id, 0], [id, Number.MAX_SAFE_INTEGER]))
        }
      })
    },
  }
}
