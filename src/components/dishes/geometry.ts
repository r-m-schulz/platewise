/** Geometry and colour helpers for the dish illustrations (no components). */

export type Rand = () => number

export function seeded(seedText: string): Rand {
  let h = 1779033703 ^ seedText.length
  for (let i = 0; i < seedText.length; i++) {
    h = Math.imul(h ^ seedText.charCodeAt(i), 3432918353)
    h = (h << 13) | (h >>> 19)
  }
  let a = h >>> 0
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function shade(hex: string, amt: number) {
  const n = parseInt(hex.slice(1), 16)
  const c = (v: number) => Math.max(0, Math.min(255, Math.round(v + amt * 255)))
  return `rgb(${c((n >> 16) & 255)} ${c((n >> 8) & 255)} ${c(n & 255)})`
}

/** Ids of the shared <defs> for one illustration (unique per recipe). */
export interface Ids {
  sh: string // soft drop shadow
  shLo: string // flatter shadow for small items
  dome: string // highlight/shadow overlay for rounded surfaces
  yolk: string
  potato: string
  salmon: string
}

export function makeIds(prefix: string): Ids {
  return {
    sh: `${prefix}-sh`, shLo: `${prefix}-shlo`, dome: `${prefix}-dome`,
    yolk: `${prefix}-yolk`, potato: `${prefix}-potato`, salmon: `${prefix}-salmon`,
  }
}

/** Smooth irregular closed shape around (cx, cy). */
export function blob(rand: Rand, cx: number, cy: number, rx: number, ry: number, n = 12, jitter = 0.12) {
  const pts = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2
    const k = 1 - jitter / 2 + rand() * jitter
    return [cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k] as const
  })
  const mid = (i: number) => {
    const [x0, y0] = pts[i % n]
    const [x1, y1] = pts[(i + 1) % n]
    return `${((x0 + x1) / 2).toFixed(1)},${((y0 + y1) / 2).toFixed(1)}`
  }
  let d = `M${mid(0)}`
  for (let i = 1; i <= n; i++) d += ` Q${pts[i % n][0].toFixed(1)},${pts[i % n][1].toFixed(1)} ${mid(i)}`
  return `${d}Z`
}

/** Random points inside an ellipse, optionally restricted to an angle range (radians). */
export function scatter(rand: Rand, n: number, cx: number, cy: number, rx: number, ry: number, sector?: [number, number]) {
  const [a0, a1] = sector ?? [0, Math.PI * 2]
  return Array.from({ length: n }, () => {
    const a = a0 + rand() * (a1 - a0)
    const k = Math.sqrt(rand())
    return { x: cx + Math.cos(a) * rx * k, y: cy + Math.sin(a) * ry * k, r: rand() * 360, j: rand() }
  })
}

/** One strand of spaghetti or noodle as a loose loop. */
export function strandPath(rand: Rand, cx: number, cy: number, rMin: number, rMax: number, wobble = 3) {
  const R = rMin + rand() * (rMax - rMin)
  const ox = (rand() - 0.5) * 14
  const oy = (rand() - 0.5) * 14
  const a0 = rand() * Math.PI * 2
  const sweep = 2.4 + rand() * 3.2
  const pts: string[] = []
  const steps = 26
  for (let i = 0; i <= steps; i++) {
    const a = a0 + (sweep * i) / steps
    const rr = R + Math.sin(i * 0.9 + a0) * wobble
    pts.push(`${(cx + ox + Math.cos(a) * rr).toFixed(1)},${(cy + oy + Math.sin(a) * rr * 0.92).toFixed(1)}`)
  }
  return `M${pts.join(' L')}`
}

/** Wavy noodle strand across an area. */
export function noodlePath(rand: Rand, x0: number, y0: number, len: number, angle: number) {
  const pts: string[] = []
  const steps = 18
  const amp = 3 + rand() * 3
  const freq = 0.9 + rand() * 0.6
  const ca = Math.cos(angle)
  const sa = Math.sin(angle)
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * len
    const w = Math.sin(i * freq) * amp
    pts.push(`${(x0 + ca * t - sa * w).toFixed(1)},${(y0 + sa * t + ca * w).toFixed(1)}`)
  }
  return `M${pts.join(' L')}`
}

