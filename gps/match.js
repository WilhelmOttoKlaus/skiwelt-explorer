// Local tangent plane centred on SkiWelt. No remote routing or tiles.
const xy = ([x, y]) => [(x - 12.2) * 75200, (y - 47.46) * 111190]
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1])
export const metres = (a, b) => {
  const rad = Math.PI / 180
  return (
    12742000 *
    Math.asin(
      Math.min(
        1,
        Math.sqrt(
          Math.sin(((a[1] - b[1]) * rad) / 2) ** 2 +
            Math.cos(a[1] * rad) * Math.cos(b[1] * rad) * Math.sin(((a[0] - b[0]) * rad) / 2) ** 2,
        ),
      ),
    )
  )
}
function project(p, { a, dx, dy, m }) {
  const u = Math.max(0, Math.min(m, (p[0] - a[0]) * dx + (p[1] - a[1]) * dy))
  return { u, off: Math.hypot(p[0] - a[0] - u * dx, p[1] - a[1] - u * dy) }
}
function lineParts(line) {
  const parts = []
  let at = 0,
    a = xy(line[0])
  for (const b of line.slice(1).map(xy)) {
    const m = dist(a, b)
    if (m > 0.1) parts.push({ a, b, dx: (b[0] - a[0]) / m, dy: (b[1] - a[1]) / m, m, at })
    at += m
    a = b
  }
  return { parts, length: at }
}
const cell = (x) => Math.floor(x / 80)
export function indexMap(d) {
  const grid = new Map(),
    huts = []
  for (const [id, shape] of Object.entries(d.geo)) {
    if (id[0] === 'H') {
      huts.push({ id, pos: shape })
      continue
    }
    for (const [n, line] of shape.entries()) {
      const { parts, length } = lineParts(line)
      // Closed outlines do not define a direction of travel.
      if (length < 30 || metres(line[0], line.at(-1)) < 15) continue
      for (const p of parts) {
        const from = p.a.map((v, i) => cell(Math.min(v, p.b[i]) - 38))
        const to = p.a.map((v, i) => cell(Math.max(v, p.b[i]) + 38))
        const edge = { ...p, id, n, length }
        for (let i = from[0]; i <= to[0]; i++)
          for (let j = from[1]; j <= to[1]; j++) {
            const k = i + ',' + j
            if (!grid.has(k)) grid.set(k, [])
            grid.get(k).push(edge)
          }
      }
    }
  }
  return { grid, huts }
}
// Compare a moving interval to local line tangents, in metres. Only keep
// the best projection per catalogue ID so vertices cannot outvote neighbours.
export function nearby(index, a, b, v) {
  const A = xy(a.pos),
    B = xy(b.pos),
    m = dist(A, B)
  if (m < 1 || v < 0.7) return []
  const mid = A.map((x, i) => (x + B[i]) / 2)
  const pool = index.grid.get(mid.map(cell).join(',')) || [],
    best = new Map()
  const accuracy = Math.max(a.a, b.a)
  for (const p of pool) {
    const lift = p.id[0] === 'L'
    if (lift && v > 12) continue
    const { off, u } = project(mid, p)
    if (off > Math.min(36, accuracy + (lift ? 10 : 17))) continue
    const dot = ((B[0] - A[0]) * p.dx + (B[1] - A[1]) * p.dy) / m
    if (dot < 0.45) continue
    const score = off + (1 - dot) * 18
    if ((best.get(p.id)?.score ?? Infinity) <= score) continue
    const at = p.at + u
    best.set(p.id, { id: p.id, n: p.n, off, score, at, length: p.length, dot, accuracy })
  }
  return [...best.values()].sort((a, b) => a.score - b.score)
}
// Neighbours smooth a crossing. Close competitors still count as ambiguous.
export function choose(edges, i) {
  const e = edges[i]
  if (!e.near?.length) return null
  const scores = e.near
    .map((p) => {
      let cost = p.score,
        weight = 1
      for (const dir of [-1, 1]) {
        for (let j = 1; j <= 3; j++) {
          const other = edges[i + dir * j]
          if (!other?.near?.length || Math.abs(other.start - e.start) > 20000) break
          const w = 1 / (j + 1)
          cost += w * (other.near.find((x) => x.id === p.id)?.score ?? 32)
          weight += w
        }
      }
      return { p, cost: cost / weight }
    })
    .sort((a, b) => a.cost - b.cost)
  const { p, cost } = scores[0]
  return { ...p, clear: !scores[1] || scores[1].cost - cost > Math.max(5, p.accuracy * 0.8) }
}
export function identify(edges) {
  const first = edges[0].hit
  if (!first) return { confidence: 0 }
  const last = edges.at(-1).hit
  let clear = 0,
    good = 0,
    along = 0,
    previous = first
  const span = last.at - first.at + (edges[0].m + edges.at(-1).m) / 2
  let m = 0
  for (const { hit: p, m: length } of edges) {
    m += length
    if (p.clear) clear += length
    if (p.accuracy <= 18 && p.off <= 14 && p.dot > 0.72) good += length
    if (p.n === first.n && p.at >= previous.at - 3) along += length
    previous = p
  }
  const evidence =
    edges.length >= 4 && m >= 55 && along >= 0.8 * m && span >= 0.65 * m && span <= 1.35 * m
  const full =
    first.at - edges[0].m / 2 <= first.length * 0.13 &&
    last.at + edges.at(-1).m / 2 >= first.length * 0.87 &&
    span >= first.length * 0.8
  const sure =
    evidence && full && edges.length >= 7 && m >= 100 && clear >= 0.78 * m && good >= 0.85 * m
  const likely = evidence && clear >= 0.48 * m
  return { confidence: sure ? 2 : likely ? 1 : 0, candidate: first.id, partial: !full }
}
// Matching an ID alone cannot complete a tour step that uses a different branch.
// Require ordered samples including both endpoints of every planned part.
export function covers(lines, points) {
  let cursor = 0
  for (const line of lines) {
    const { parts, length } = lineParts(line)
    if (!parts.length) return false
    for (let n = 0; n <= 4; n++) {
      const k = (n * length) / 4
      const p = parts.find((x) => x.at + x.m >= k) || parts.at(-1)
      const pos = [p.a[0] + p.dx * (k - p.at), p.a[1] + p.dy * (k - p.at)]
      while (
        cursor < points.length &&
        dist(xy(points[cursor].pos), pos) > Math.min(65, 20 + length * 0.08)
      )
        cursor++
      if (cursor === points.length) return false
    }
  }
  return true
}

// Feed the optional distance hint only from fresh fixes. A missing line
// on the map is not evidence that the user is in danger or on a wrong run.
export function routeDistance(lines, pos) {
  const p = xy(pos)
  let nearest = Infinity
  for (const line of lines)
    for (const edge of lineParts(line).parts) nearest = Math.min(nearest, project(p, edge).off)
  return nearest
}
