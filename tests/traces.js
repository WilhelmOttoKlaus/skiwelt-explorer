import { metres } from '../gps/match.js'
export function trace(line, start = Date.UTC(2027, 0, 5, 7, 10), v = 9, z = 1200, rise = -0.2, a = 5) {
  const points = [{ t: start, pos: line[0], z, a, s: v }]
  let m = 0
  for (let k = 1; k < line.length; k++) {
    const from = line[k - 1],
      to = line[k],
      length = metres(from, to),
      n = Math.ceil(length / (v * 3))
    for (let i = 1; i <= n; i++) {
      const pos = from.map((x, j) => x + (i * (to[j] - x)) / n)
      m += length / n
      points.push({ pos, t: start + Math.round((m / v) * 1000), z: z + rise * m, a, s: v })
    }
  }
  return points
}
