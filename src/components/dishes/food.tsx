import type { ReactNode } from 'react'
import { blob, type Ids, type Rand, scatter, shade, strandPath } from './geometry'

/**
 * Food drawing primitives for the generated dish illustrations.
 * Each item is drawn around (0, 0) in local units and placed with <At>.
 * Light comes from the top left; items cast a soft shadow via the `sh` filter.
 */

export function Defs({ ids }: { ids: Ids }) {
  return (
    <defs>
      <filter id={ids.sh} x="-30%" y="-30%" width="160%" height="160%">
        <feDropShadow dx="1.4" dy="2.4" stdDeviation="1.6" floodColor="#3b2a17" floodOpacity="0.3" />
      </filter>
      <filter id={ids.shLo} x="-40%" y="-40%" width="180%" height="180%">
        <feDropShadow dx="0.7" dy="1.2" stdDeviation="0.7" floodColor="#3b2a17" floodOpacity="0.32" />
      </filter>
      <radialGradient id={ids.dome} cx="0.36" cy="0.32" r="0.78">
        <stop offset="0" stopColor="#fff" stopOpacity="0.42" />
        <stop offset="0.55" stopColor="#fff" stopOpacity="0" />
        <stop offset="1" stopColor="#2a1a0a" stopOpacity="0.2" />
      </radialGradient>
      <radialGradient id={ids.yolk} cx="0.38" cy="0.34" r="0.7">
        <stop offset="0" stopColor="#FFD95A" />
        <stop offset="0.7" stopColor="#F2A818" />
        <stop offset="1" stopColor="#DE8A0C" />
      </radialGradient>
      <radialGradient id={ids.potato} cx="0.4" cy="0.38" r="0.7">
        <stop offset="0" stopColor="#FBE9B4" />
        <stop offset="0.65" stopColor="#F0CF7E" />
        <stop offset="1" stopColor="#D9A84E" />
      </radialGradient>
      <linearGradient id={ids.salmon} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#F9A985" />
        <stop offset="0.55" stopColor="#EF8460" />
        <stop offset="1" stopColor="#DD6A45" />
      </linearGradient>
    </defs>
  )
}

export function At({ x, y, r = 0, s = 1, children, filter }: {
  x: number; y: number; r?: number; s?: number; children: ReactNode; filter?: string
}) {
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r.toFixed(1)}) scale(${s})`}
      filter={filter ? `url(#${filter})` : undefined}>
      {children}
    </g>
  )
}

// ── Starches ─────────────────────────────────────────────────────────────────

/** Cooked rice: a mound of individual grains. */
export function Rice({ rand, cx, cy, rx, ry, color = '#F6F1E3', sector, ids, density = 1 }: {
  rand: Rand; cx: number; cy: number; rx: number; ry: number; color?: string
  sector?: [number, number]; ids: Ids; density?: number
}) {
  const n = Math.round(((rx * ry) / 7) * density)
  const base = sector ? null : <path d={blob(rand, cx, cy, rx, ry, 14, 0.1)} fill={shade(color, -0.07)} />
  return (
    <g>
      {base}
      {scatter(rand, n, cx, cy, rx, ry, sector).map((p, i) => (
        <ellipse key={i} cx={p.x} cy={p.y} rx={3.6} ry={1.6} transform={`rotate(${p.r} ${p.x} ${p.y})`}
          fill={p.j > 0.7 ? shade(color, -0.05) : color} stroke={shade(color, -0.16)} strokeWidth={0.45} />
      ))}
      {!sector && <path d={blob(rand, cx, cy, rx, ry, 14, 0.06)} fill={`url(#${ids.dome})`} />}
    </g>
  )
}

/** Plump arborio grains in a creamy base (risotto). */
export function RisottoGrains({ rand, cx, cy, rx, ry, n }: { rand: Rand; cx: number; cy: number; rx: number; ry: number; n: number }) {
  return (
    <g>
      {scatter(rand, n, cx, cy, rx, ry).map((p, i) => (
        <ellipse key={i} cx={p.x} cy={p.y} rx={3.4} ry={2.2} transform={`rotate(${p.r} ${p.x} ${p.y})`}
          fill={p.j > 0.5 ? '#F7EDD0' : '#F1E3BE'} stroke="#D6C293" strokeWidth={0.45} />
      ))}
    </g>
  )
}

export function Strands({ rand, cx, cy, rMin, rMax, n, color, width = 3.4, wobble }: {
  rand: Rand; cx: number; cy: number; rMin: number; rMax: number; n: number; color: string; width?: number; wobble?: number
}) {
  const paths = Array.from({ length: n }, () => strandPath(rand, cx, cy, rMin, rMax, wobble))
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      {paths.map((d, i) => (
        <g key={i}>
          <path d={d} stroke={shade(color, -0.2)} strokeWidth={width + 1.3} transform="translate(0.6 1)" />
          <path d={d} stroke={color} strokeWidth={width} />
          <path d={d} stroke="#fff" strokeOpacity={0.28} strokeWidth={width * 0.28} transform="translate(-0.6 -0.7)" />
        </g>
      ))}
    </g>
  )
}

export function Fusilli() {
  return (
    <g>
      <rect x={-12} y={-5} width={24} height={10} rx={5} fill="#EDCB7A" />
      <g stroke="#C99D45" strokeWidth={1.5} strokeLinecap="round">
        {[-7, -2, 3, 8].map((x) => <path key={x} d={`M${x - 2.5},-4.4 L${x + 1.5},4.4`} />)}
      </g>
      <rect x={-12} y={-5} width={24} height={10} rx={5} fill="none" stroke="#C99D45" strokeWidth={0.6} />
      <path d="M-9,-3 L8,-3" stroke="#fff" strokeOpacity={0.35} strokeWidth={1.2} strokeLinecap="round" />
    </g>
  )
}

export function BreadSlice({ toasted = true }: { toasted?: boolean }) {
  const loaf = 'M-24,20 L-24,-6 C-29,-15 -22,-27 -9,-26 C-4,-33 6,-33 11,-26 C24,-27 29,-15 24,-6 L24,20 Q24,24 20,24 L-20,24 Q-24,24 -24,20Z'
  return (
    <g>
      <path d={loaf} fill="#A9682F" />
      <path d={loaf} fill={toasted ? '#E9C88C' : '#F2DFB4'} transform="scale(0.84) translate(0 1)" />
      <path d={loaf} fill="#C98F4E" opacity={0.25} transform="scale(0.62) translate(0 2)" />
      {[[-8, -8], [6, -4], [-3, 6], [9, 10], [-11, 12], [2, -15]].map(([x, y], i) => (
        <ellipse key={i} cx={x} cy={y} rx={1.8} ry={1.1} fill="#C99A5B" opacity={0.75} />
      ))}
    </g>
  )
}

/** Half of a rolled tortilla wrap; the cut end (left) shows the filling. */
export function WrapHalf({ rand }: { rand: Rand }) {
  return (
    <g>
      <path d="M-34,-24 L40,-24 C52,-24 56,-10 56,0 C56,10 52,24 40,24 L-34,24Z" fill="#EFDDB2" />
      <path d="M-34,-24 L40,-24 C52,-24 56,-10 56,0 C56,10 52,24 40,24 L-34,24" fill="none" stroke="#D8BC82" strokeWidth={1.2} />
      <path d="M-30,-16 C-4,-20 24,-20 48,-14" stroke="#fff" strokeOpacity={0.45} strokeWidth={4} fill="none" strokeLinecap="round" />
      <path d="M-28,10 C0,16 28,14 50,4" stroke="#D2B172" strokeWidth={1.3} fill="none" />
      {Array.from({ length: 9 }, (_, i) => {
        const x = -24 + rand() * 72
        const y = -18 + rand() * 36
        return <path key={i} d={blob(rand, x, y, 3 + rand() * 3, 2 + rand() * 1.5, 6, 0.5)} fill="#B9813F" opacity={0.45} />
      })}
      {/* cut face */}
      <ellipse cx={-34} cy={0} rx={15} ry={24} fill="#E4C78E" />
      <ellipse cx={-34} cy={0} rx={12.5} ry={21} fill="#F6EEDC" />
      <path d="M-34,-21 C-24,-14 -26,10 -34,14 C-40,10 -40,-8 -34,-10" stroke="#E7CF9C" strokeWidth={1.6} fill="none" />
      <rect x={-41} y={-15} width={11} height={5} rx={2.5} fill="#C98A4B" transform="rotate(-25 -36 -12)" />
      <rect x={-35} y={-8} width={10} height={4.5} rx={2.2} fill="#D8402F" transform="rotate(20 -30 -6)" />
      <rect x={-42} y={-3} width={11} height={5} rx={2.5} fill="#B9773D" transform="rotate(10 -37 0)" />
      <rect x={-36} y={5} width={9} height={4} rx={2} fill="#EDB52F" transform="rotate(-15 -32 7)" />
      <rect x={-42} y={10} width={9} height={4} rx={2} fill="#C98A4B" transform="rotate(30 -38 12)" />
      <circle cx={-29} cy={12} r={2.4} fill="#FFFDF6" /><circle cx={-39} cy={-19} r={2} fill="#FFFDF6" />
      <path d="M-38,1 C-34,-1 -30,0 -28,2" stroke="#9D4A7C" strokeWidth={1.4} fill="none" strokeLinecap="round" />
    </g>
  )
}

// ── Proteins ────────────────────────────────────────────────────────────────

export function SalmonFillet({ ids }: { ids: Ids }) {
  const shape = 'M-62,-16 C-54,-34 30,-38 58,-26 C70,-19 68,18 55,28 C30,40 -46,38 -61,22 C-69,12 -69,-6 -62,-16Z'
  const cid = `${ids.salmon}-clip`
  return (
    <g>
      <clipPath id={cid}><path d={shape} /></clipPath>
      <path d={shape} fill={`url(#${ids.salmon})`} />
      <g clipPath={`url(#${cid})`} fill="none" strokeLinecap="round">
        {[-50, -36, -22, -8, 6, 20, 34, 48].map((x, i) => (
          <path key={x} d={`M${x + 10},-40 C${x - 6},-20 ${x + 10},-2 ${x - 2},14 S${x - 8},32 ${x - 4},42`} stroke="#FFE3D3"
            strokeWidth={i % 2 ? 1.8 : 2.6} strokeOpacity={0.85} />
        ))}
        {/* roasted top edge */}
        <path d={shape} stroke="#C4532F" strokeWidth={5} strokeOpacity={0.55} />
        <path d="M-50,-26 C-20,-34 20,-34 48,-26" stroke="#fff" strokeOpacity={0.35} strokeWidth={4} />
      </g>
      {[[-30, 8], [-12, -14], [10, 16], [28, -6], [42, 12], [-44, -4]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={1} fill="#4A2A1A" opacity={0.6} />
      ))}
    </g>
  )
}

/** One slice of a cooked chicken breast: pale cut face, browned crust, soy-ginger glaze. */
export function ChickenSlice() {
  const outline = 'M-24,-2 C-22,-9 18,-10 24,-4 C27,0 25,6 20,8 C6,11 -16,10 -22,6 C-25,4 -25,1 -24,-2Z'
  return (
    <g>
      <path d={outline} fill="#A9612A" />
      <path d={outline} fill="#F2E0C3" transform="scale(0.86 0.72) translate(0 1)" />
      <path d={outline} fill="#D08A3E" opacity={0.38} transform="scale(0.86 0.72) translate(0 1)" />
      <path d="M-18,-4 C-8,-7 10,-7 19,-3" stroke="#fff" strokeOpacity={0.6} strokeWidth={1.6} fill="none" strokeLinecap="round" />
      <path d="M-20,5 C-8,8 8,8 19,5" stroke="#7A3F16" strokeOpacity={0.45} strokeWidth={1.4} fill="none" strokeLinecap="round" />
    </g>
  )
}

export function ChickenStrip({ color = '#C98A4B' }: { color?: string }) {
  return (
    <g>
      <path d="M-14,-3 C-6,-6 6,-6 14,-3 C15,1 13,4 9,4 C2,5 -6,5 -12,3 C-15,2 -15,-1 -14,-3Z" fill={color} />
      <path d="M-10,-2.5 C-3,-4.5 5,-4.5 11,-2.5" stroke="#F2D6AE" strokeWidth={1.6} fill="none" strokeLinecap="round" opacity={0.8} />
      <path d="M-6,1 L-2,1 M3,1.6 L7,1.2" stroke="#7E4A22" strokeWidth={1.4} strokeLinecap="round" opacity={0.6} />
    </g>
  )
}

export function Prawn() {
  // Curled "C" body with shell segments and a tail fan.
  const arc = 'M-10,-8 C-14,-2 -12,8 -2,11 C8,13 14,6 12,-2'
  return (
    <g>
      <path d={arc} fill="none" stroke="#E86E4E" strokeWidth={10.5} strokeLinecap="round" />
      <path d={arc} fill="none" stroke="#F79A79" strokeWidth={7.5} strokeLinecap="round" />
      <path d="M-12,-5 C-14,0 -12,6 -6,9" fill="none" stroke="#FFD6C4" strokeWidth={2} strokeLinecap="round" opacity={0.8} />
      <g stroke="#E3603F" strokeWidth={1.3} strokeLinecap="round">
        <path d="M-15,0 L-8,1" /><path d="M-12,7 L-6,4" /><path d="M-4,13 L-2,7" /><path d="M5,13 L3,7" /><path d="M12,8 L7,4" />
      </g>
      <path d="M12,-4 L19,-11 L16,-2 L22,-4 L13,2Z" fill="#D9522F" />
      <circle cx={-9} cy={-9} r={1.3} fill="#5a2a1a" />
    </g>
  )
}

/** Fried or poached egg in a single piece: white plus yolk. */
export function Egg({ rand, ids, size = 1, inSauce = false }: { rand: Rand; ids: Ids; size?: number; inSauce?: boolean }) {
  return (
    <g transform={`scale(${size})`}>
      <path d={blob(rand, 0, 0, 22, 19, 10, 0.24)} fill={inSauce ? '#FAF5EA' : '#FFFDF6'} />
      <path d={blob(rand, 0, 0, 22, 19, 10, 0.1)} fill="none" stroke="#EDE3CC" strokeWidth={1.2} />
      <circle cx={2} cy={1} r={9.5} fill="#E9A21C" opacity={0.35} transform="translate(1 1.5)" />
      <circle cx={2} cy={1} r={9} fill={`url(#${ids.yolk})`} />
      <ellipse cx={-1} cy={-2.5} rx={3} ry={2} fill="#fff" opacity={0.6} />
    </g>
  )
}

export function TofuCube() {
  return (
    <g>
      <rect x={-9.5} y={-9.5} width={19} height={19} rx={3.5} fill="#D99B45" />
      <rect x={-9.5} y={-9.5} width={16.5} height={16.5} rx={3} fill="#F4E2B4" />
      <rect x={-9.5} y={-9.5} width={16.5} height={16.5} rx={3} fill="none" stroke="#E2B467" strokeWidth={1.4} />
      <path d="M-6,-6 L2,-6" stroke="#fff" strokeOpacity={0.55} strokeWidth={1.4} strokeLinecap="round" />
    </g>
  )
}

export function HalloumiSlice() {
  return (
    <g>
      <rect x={-20} y={-11} width={40} height={22} rx={4} fill="#F3E7CB" />
      <rect x={-20} y={-11} width={40} height={22} rx={4} fill="none" stroke="#D9B978" strokeWidth={1.4} />
      <g stroke="#8E5A2B" strokeWidth={2.6} strokeLinecap="round" opacity={0.85}>
        {[-12, -3, 6, 15].map((x) => <path key={x} d={`M${x - 4},-8 L${x + 3},8`} />)}
      </g>
      <path d="M-16,-7 L14,-7" stroke="#fff" strokeOpacity={0.5} strokeWidth={1.4} strokeLinecap="round" />
    </g>
  )
}

/** Small brown crumbles of mince on a sauce. */
export function Mince({ rand, cx, cy, rx, ry, n, colors = ['#6E2918', '#82341F', '#5B2214'] }: {
  rand: Rand; cx: number; cy: number; rx: number; ry: number; n: number; colors?: string[]
}) {
  return (
    <g>
      {scatter(rand, n, cx, cy, rx, ry).map((p, i) => (
        <path key={i} d={blob(rand, p.x, p.y, 3 + p.j * 2.4, 2.4 + p.j * 1.6, 6, 0.5)} fill={colors[i % colors.length]} />
      ))}
    </g>
  )
}

export function TunaFlake({ rand }: { rand: Rand }) {
  return (
    <g>
      <path d={blob(rand, 0, 0, 11, 8, 8, 0.35)} fill="#D9B48F" />
      <path d={blob(rand, 1, 1, 7, 5, 7, 0.4)} fill="#C79A72" opacity={0.6} />
      <path d="M-7,-3 C-2,-5 3,-4 8,-1 M-7,2 C-2,0 3,1 7,4" stroke="#F0DCC4" strokeWidth={1.3} fill="none" strokeLinecap="round" />
    </g>
  )
}

// ── Vegetables and fruit ─────────────────────────────────────────────────────

export function PotatoHalf({ ids, whole = false }: { ids: Ids; whole?: boolean }) {
  if (whole) {
    return (
      <g>
        <ellipse cx={0} cy={0} rx={14} ry={11.5} fill="#D3A665" />
        <ellipse cx={0} cy={0} rx={14} ry={11.5} fill={`url(#${ids.dome})`} />
        <circle cx={-4} cy={3} r={1} fill="#9C6E38" /><circle cx={5} cy={-2} r={0.9} fill="#9C6E38" />
      </g>
    )
  }
  return (
    <g>
      <ellipse cx={0} cy={0} rx={15} ry={12.5} fill="#B9874C" />
      <ellipse cx={-0.8} cy={-0.8} rx={13} ry={10.6} fill={`url(#${ids.potato})`} />
      <path d="M-12,4 C-8,9 6,10 12,4" stroke="#C88A3C" strokeWidth={2.4} fill="none" opacity={0.55} strokeLinecap="round" />
    </g>
  )
}

export function GreenBean({ len = 64, color = '#4E8B3A' }: { len?: number; color?: string }) {
  const h = len / 2
  return (
    <g strokeLinecap="round" fill="none">
      <path d={`M${-h},1 C${-h / 3},-2.5 ${h / 3},-2.5 ${h},0.5`} stroke={shade(color, -0.12)} strokeWidth={6.6} />
      <path d={`M${-h},0 C${-h / 3},-3.5 ${h / 3},-3.5 ${h},-0.5`} stroke={color} strokeWidth={5.4} />
      <path d={`M${-h + 5},-1.6 C${-h / 3},-4.3 ${h / 3},-4.3 ${h - 5},-2`} stroke="#9CCB78" strokeWidth={1.3} opacity={0.8} />
      <path d={`M${h},-0.5 l3,-1`} stroke="#6E8A3A" strokeWidth={1.6} />
    </g>
  )
}

export function Broccoli() {
  const buds: Array<[number, number, number]> = [
    [0, -3, 7.5], [-8, 0, 6.5], [8, 0, 6.5], [-4, -10, 6], [5, -10, 6], [-10, -7, 4.8], [11, -7, 4.8], [0, 5, 5],
  ]
  return (
    <g>
      <path d="M-4,4 L-5.5,17 Q0,20 5.5,17 L4,4Z" fill="#A9C67C" />
      <path d="M-2,8 L-2.5,15" stroke="#CFE0A8" strokeWidth={1.2} strokeLinecap="round" />
      {buds.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill={i % 2 ? '#3E7A33' : '#4A8A3B'} />)}
      {buds.map(([x, y, r], i) => <circle key={`d${i}`} cx={x + r * 0.25} cy={y + r * 0.3} r={r * 0.35} fill="#2E6127" opacity={0.6} />)}
      {buds.map(([x, y, r], i) => <circle key={`h${i}`} cx={x - r * 0.35} cy={y - r * 0.35} r={r * 0.32} fill="#86B85F" opacity={0.75} />)}
    </g>
  )
}

export function LemonSlice({ r = 15, peel = '#F2C230', flesh = '#F9DC55', pith = '#FFF6CF' }: {
  r?: number; peel?: string; flesh?: string; pith?: string
}) {
  const segs = 9
  const ri = r * 0.8
  return (
    <g>
      <circle r={r} fill={peel} />
      <circle r={r * 0.9} fill={pith} />
      {Array.from({ length: segs }, (_, i) => {
        const a0 = (i / segs) * Math.PI * 2 + 0.06
        const a1 = ((i + 1) / segs) * Math.PI * 2 - 0.06
        const p = (a: number, rr: number) => `${(Math.cos(a) * rr).toFixed(2)},${(Math.sin(a) * rr).toFixed(2)}`
        return <path key={i} d={`M${p(a0, 1.8)} L${p(a0, ri)} A${ri},${ri} 0 0 1 ${p(a1, ri)} L${p(a1, 1.8)}Z`} fill={flesh} />
      })}
      <circle r={1.8} fill={pith} />
      <ellipse cx={-r * 0.35} cy={-r * 0.4} rx={r * 0.3} ry={r * 0.15} fill="#fff" opacity={0.4} transform="rotate(-30)" />
    </g>
  )
}

/** A citrus wedge seen from above (half-moon). */
export function CitrusWedge({ peel = '#5E9B35', flesh = '#D4E48D' }: { peel?: string; flesh?: string }) {
  return (
    <g>
      <path d="M-18,0 A18,18 0 0 1 18,0Z" fill={peel} />
      <path d="M-15,0 A15,15 0 0 1 15,0Z" fill="#F4F6DC" />
      <path d="M-13.5,0 A13.5,13.5 0 0 1 13.5,0Z" fill={flesh} />
      <g stroke="#F4F6DC" strokeWidth={1.1}>
        {[-60, -30, 0, 30, 60].map((d) => (
          <path key={d} d={`M0,0 L${(Math.sin((d * Math.PI) / 180) * 13).toFixed(1)},${(-Math.cos((d * Math.PI) / 180) * 13).toFixed(1)}`} />
        ))}
      </g>
      <path d="M-18,0 L18,0" stroke={shade(peel, -0.1)} strokeWidth={1.2} />
    </g>
  )
}

export function CherryTomato({ half = false }: { half?: boolean }) {
  if (!half) {
    return (
      <g>
        <circle r={8.5} fill="#D8392A" />
        <ellipse cx={-3} cy={-3.4} rx={2.6} ry={1.7} fill="#fff" opacity={0.55} transform="rotate(-30 -3 -3.4)" />
        <path d="M0,0 l3,-1.4 M0,0 l-2.4,-2.2 M0,0 l-0.6,3.2 M0,0 l2.6,2.2 M0,0 l-3.2,0.8" stroke="#3F6E2C" strokeWidth={1.4} strokeLinecap="round"
          transform="translate(1.5 1)" />
      </g>
    )
  }
  return (
    <g>
      <circle r={8.5} fill="#CF3324" />
      <circle r={7} fill="#EE6448" />
      {[0, 120, 240].map((d) => (
        <g key={d} transform={`rotate(${d})`}>
          <ellipse cx={0} cy={-3.6} rx={2.4} ry={2.8} fill="#F6C46E" />
          <circle cx={-0.6} cy={-3.6} r={0.7} fill="#E7A84D" /><circle cx={0.8} cy={-3} r={0.6} fill="#E7A84D" />
        </g>
      ))}
      <circle r={1.6} fill="#F7B4A0" />
    </g>
  )
}

export function PepperStrip({ color = '#D8402F', len = 28 }: { color?: string; len?: number }) {
  const h = len / 2
  return (
    <g strokeLinecap="round" fill="none">
      <path d={`M${-h},2 C${-h / 2},-4 ${h / 2},-4 ${h},2`} stroke={shade(color, -0.12)} strokeWidth={6.4} />
      <path d={`M${-h},1 C${-h / 2},-5 ${h / 2},-5 ${h},1`} stroke={color} strokeWidth={5} />
      <path d={`M${-h + 3},-1 C${-h / 2},-5.6 ${h / 2},-5.6 ${h - 3},-1`} stroke="#fff" strokeOpacity={0.45} strokeWidth={1.2} />
    </g>
  )
}

export function PepperChunk({ color = '#D8402F' }: { color?: string }) {
  return (
    <g>
      <path d="M-11,-8 C-4,-11 6,-10 11,-6 C12,0 10,7 6,9 C-1,11 -8,10 -11,6 C-13,1 -13,-4 -11,-8Z" fill={color} />
      <path d="M-11,-8 C-4,-11 6,-10 11,-6 C12,0 10,7 6,9 C-1,11 -8,10 -11,6 C-13,1 -13,-4 -11,-8Z" fill="none" stroke={shade(color, -0.12)} strokeWidth={1} />
      <path d="M-7,-6 C-2,-8 4,-8 7,-5" stroke="#fff" strokeOpacity={0.5} strokeWidth={1.6} fill="none" strokeLinecap="round" />
      <path d="M-6,4 C-2,6 3,6 6,3" stroke="#2a1a10" strokeOpacity={0.35} strokeWidth={2} fill="none" strokeLinecap="round" />
    </g>
  )
}

export function OnionWedge({ red = true }: { red?: boolean }) {
  const outer = red ? '#8A3769' : '#E9D6B3'
  const inner = red ? '#E8CDE0' : '#F7EEDC'
  return (
    <g fill="none" strokeLinecap="round">
      {[13, 9.5, 6].map((r, i) => (
        <g key={r}>
          <path d={`M${-r},0 A${r},${r} 0 0 1 ${r},0`} stroke={outer} strokeWidth={i === 0 ? 2.6 : 2} />
          <path d={`M${-r + 1.4},0.4 A${r - 1.4},${r - 1.4} 0 0 1 ${r - 1.4},0.4`} stroke={inner} strokeWidth={1.2} />
        </g>
      ))}
    </g>
  )
}

export function OnionSliver({ red = true }: { red?: boolean }) {
  return (
    <path d="M-9,2 C-4,-3 4,-3 9,2" fill="none" stroke={red ? '#9D4A7C' : '#EADBBF'} strokeWidth={2.2} strokeLinecap="round" />
  )
}

export function Courgette() {
  return (
    <g>
      <path d="M-10,0 A10,10 0 0 1 10,0Z" fill="#E6EBB8" />
      <path d="M-10,0 A10,10 0 0 1 10,0" fill="none" stroke="#3F6B2F" strokeWidth={2.6} />
      {[-5, -2, 2, 5].map((x) => <circle key={x} cx={x} cy={-3.4} r={0.9} fill="#C6CC86" />)}
      <path d="M-10,0 L10,0" stroke="#D3D99A" strokeWidth={1.4} />
      <ellipse cx={3} cy={-5} rx={3} ry={1.6} fill="#8E6A2E" opacity={0.35} />
    </g>
  )
}

export function SpinachLeaf({ color = '#2F6A2C', s = 1 }: { color?: string; s?: number }) {
  return (
    <g transform={`scale(${s})`}>
      <path d="M-15,0 C-10,-10 7,-11 15,-1 C8,9 -9,10 -15,0Z" fill={color} />
      <path d="M-18,1 L13,-1" stroke={shade(color, 0.16)} strokeWidth={1.1} strokeLinecap="round" />
      <path d="M-6,0 l4,-4 M2,-0.4 l4,-4 M-4,0.4 l4,3.6 M4,-0.2 l3.6,3.6" stroke={shade(color, 0.12)} strokeWidth={0.7} strokeLinecap="round" />
    </g>
  )
}

export function HerbFleck({ color = '#4C8A3C' }: { color?: string }) {
  return <path d="M-2.6,0 C-2,-2.4 1.6,-2.6 2.8,-0.6 C1.8,2 -1.6,2.2 -2.6,0Z" fill={color} />
}

export function SpringOnionRing() {
  return (
    <g>
      <circle r={3} fill="#E2EFC6" />
      <circle r={3} fill="none" stroke="#5A9A3C" strokeWidth={1.4} />
    </g>
  )
}

export function Pea() {
  return (
    <g>
      <circle r={4.2} fill="#6FA53E" />
      <circle cx={-1.3} cy={-1.4} r={1.4} fill="#B4DA80" opacity={0.85} />
    </g>
  )
}

export function KidneyBean({ color = '#6B2422' }: { color?: string }) {
  return (
    <g>
      <path d="M-8,-3 C-7,-8 3,-8 7,-4 C9,-1 9,4 4,6 C1,7 -1,3 -3,4 C-7,6 -10,1 -8,-3Z" fill={color} />
      <path d="M-5,-4 C-2,-6 2,-6 4,-4" stroke="#fff" strokeOpacity={0.4} strokeWidth={1.4} fill="none" strokeLinecap="round" />
    </g>
  )
}

export function Cannellini() {
  return (
    <g>
      <path d="M-8,-3 C-7,-7 3,-7 7,-4 C9,-1 9,4 4,5.5 C1,6.4 -1,3 -3,3.8 C-7,5.6 -10,1 -8,-3Z" fill="#F2EAD6" />
      <path d="M-8,-3 C-7,-7 3,-7 7,-4 C9,-1 9,4 4,5.5 C1,6.4 -1,3 -3,3.8 C-7,5.6 -10,1 -8,-3Z" fill="none" stroke="#D3C3A0" strokeWidth={0.8} />
    </g>
  )
}

export function BlackBean() {
  return (
    <g>
      <ellipse rx={5.4} ry={3.6} fill="#2A2426" />
      <ellipse cx={-1.6} cy={-1.3} rx={2} ry={0.9} fill="#77696C" opacity={0.8} />
      <path d="M3.6,-1 L4.8,0.6" stroke="#F1ECE6" strokeWidth={0.9} strokeLinecap="round" />
    </g>
  )
}

export function Chickpea() {
  return (
    <g>
      <circle r={5.6} fill="#D7A85C" />
      <path d="M-2.6,-4 C-1,-1 -1,2 -3,4.4" stroke="#B5823D" strokeWidth={1} fill="none" />
      <circle cx={-2} cy={-2} r={1.8} fill="#F0CB8A" opacity={0.75} />
      <circle cx={2.6} cy={2.4} r={1.4} fill="#8C5A26" opacity={0.45} />
    </g>
  )
}

export function CornKernel() {
  return (
    <g>
      <rect x={-2.8} y={-2.4} width={5.6} height={4.8} rx={1.8} fill="#F2C33E" />
      <rect x={-1.8} y={-1.6} width={2.2} height={1.4} rx={0.7} fill="#FCE8A0" />
    </g>
  )
}

export function SweetPotatoCube() {
  return (
    <g>
      <rect x={-7.5} y={-7.5} width={15} height={15} rx={3} fill="#C9631F" />
      <rect x={-7.5} y={-7.5} width={13} height={13} rx={2.6} fill="#EE9342" />
      <rect x={-5} y={-5} width={6} height={2} rx={1} fill="#F8BE7C" />
      <path d="M4,-7 l2,2 M-7,4 l2,2" stroke="#8A3D10" strokeWidth={1.6} strokeLinecap="round" opacity={0.6} />
    </g>
  )
}

export function MushroomSlice() {
  const outline = 'M-13,1 C-13,-10 13,-10 13,1 C13,3.6 9,4 5,3 L4.6,10 C4.4,12.4 -4.4,12.4 -4.6,10 L-5,3 C-9,4 -13,3.6 -13,1Z'
  return (
    <g>
      <path d={outline} fill="#6E4B33" />
      <path d={outline} fill="#EADBBE" transform="scale(0.82 0.8) translate(0 1.6)" />
      <path d="M-9,1 C-5,2.4 5,2.4 9,1" fill="none" stroke="#C4A57B" strokeWidth={1.2} />
      <path d="M-1,4 L-1,9" stroke="#D3BC95" strokeWidth={1} />
      <path d="M-8,-5 C-3,-8 3,-8 7,-6" stroke="#9C7558" strokeWidth={1.4} fill="none" strokeLinecap="round" opacity={0.7} />
    </g>
  )
}

export function Blueberry() {
  return (
    <g>
      <circle r={5.6} fill="#3B3A6E" />
      <circle cx={-1.8} cy={-1.8} r={2.4} fill="#7174A8" opacity={0.6} />
      <path d="M0,0 l1.6,0 M0,0 l-0.8,1.4 M0,0 l-0.8,-1.4" stroke="#1F1D3D" strokeWidth={1} strokeLinecap="round" transform="translate(1.6 1.2)" />
    </g>
  )
}

export function Raspberry() {
  const d: Array<[number, number]> = [[0, 0], [-3.6, -1.4], [3.6, -1.4], [-2, 3], [2.2, 3], [0, -4], [-4, 2.4], [4, 2.4]]
  return (
    <g>
      {d.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={2.9} fill={i % 2 ? '#C13348' : '#D24158'} />)}
      {d.map(([x, y], i) => <circle key={`h${i}`} cx={x - 0.8} cy={y - 0.9} r={0.9} fill="#F2A1AE" opacity={0.8} />)}
      <circle r={1.4} fill="#7E1D2E" />
    </g>
  )
}

export function FetaCrumble({ rand }: { rand: Rand }) {
  return (
    <g>
      <path d={blob(rand, 0, 0, 5.5, 4.4, 6, 0.55)} fill="#FBF8EF" />
      <path d={blob(rand, 0, 0, 5.5, 4.4, 6, 0.3)} fill="none" stroke="#E4DAC4" strokeWidth={0.7} />
    </g>
  )
}

export function Shreds({ rand, cx, cy, rx, ry, n, color = '#F5EBC9' }: {
  rand: Rand; cx: number; cy: number; rx: number; ry: number; n: number; color?: string
}) {
  return (
    <g>
      {scatter(rand, n, cx, cy, rx, ry).map((p, i) => (
        <rect key={i} x={p.x - 2.4} y={p.y - 0.7} width={4.8} height={1.4} rx={0.7} fill={color}
          stroke={shade(color, -0.12)} strokeWidth={0.3} transform={`rotate(${p.r} ${p.x} ${p.y})`} />
      ))}
    </g>
  )
}

export function Dust({ rand, cx, cy, rx, ry, n, color, size = 0.9 }: {
  rand: Rand; cx: number; cy: number; rx: number; ry: number; n: number; color: string; size?: number
}) {
  return (
    <g>
      {scatter(rand, n, cx, cy, rx, ry).map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={size * (0.6 + p.j * 0.7)} fill={color} />)}
    </g>
  )
}

export function OatFlakes({ rand, cx, cy, rx, ry, n }: { rand: Rand; cx: number; cy: number; rx: number; ry: number; n: number }) {
  return (
    <g>
      {scatter(rand, n, cx, cy, rx, ry).map((p, i) => (
        <ellipse key={i} cx={p.x} cy={p.y} rx={3.8} ry={2.7} transform={`rotate(${p.r} ${p.x} ${p.y})`}
          fill={p.j > 0.5 ? '#DBC59C' : '#E3D0AA'} stroke="#C2A77A" strokeWidth={0.5} />
      ))}
    </g>
  )
}
