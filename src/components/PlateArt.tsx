import { memo } from 'react'
import type { ArtLayer, Recipe } from '../lib/types'
import { clipFor, DISHES } from './dishes/dishes'
import { VesselBack } from './dishes/vessels'
import { Defs } from './dishes/food'
import { makeIds, seeded as seededDish } from './dishes/geometry'

/**
 * Generated top-down dish illustration — used when a recipe has no photo.
 * Recipes with a hand-composed dish (components/dishes) get that; any other
 * recipe falls back to the generic layered plate below. Deterministic.
 */

function seeded(seedText: string) {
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

const CX = 200
const CY = 150
const FOOD_R = 84

type Rand = () => number

function pointIn(rand: Rand, maxR: number, sector?: [number, number]) {
  const [a0, a1] = sector ?? [0, Math.PI * 2]
  const a = a0 + rand() * (a1 - a0)
  const r = Math.sqrt(rand()) * maxR
  return { x: CX + Math.cos(a) * r, y: CY + Math.sin(a) * r, a }
}

function blobPath(rand: Rand, r: number) {
  const n = 10
  const pts = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2
    const rr = r * (0.9 + rand() * 0.14)
    return [CX + Math.cos(a) * rr, CY + Math.sin(a) * rr] as const
  })
  const mid = (i: number) => {
    const [x0, y0] = pts[i % n]
    const [x1, y1] = pts[(i + 1) % n]
    return `${(x0 + x1) / 2},${(y0 + y1) / 2}`
  }
  let d = `M${mid(0)}`
  for (let i = 1; i <= n; i++) d += ` Q${pts[i % n].join(',')} ${mid(i)}`
  return `${d}Z`
}

function shade(hex: string, amt: number) {
  const n = parseInt(hex.slice(1), 16)
  const c = (v: number) => Math.max(0, Math.min(255, Math.round(v + amt * 255)))
  const r = c((n >> 16) & 255)
  const g = c((n >> 8) & 255)
  const b = c(n & 255)
  return `rgb(${r} ${g} ${b})`
}

function Layer({ layer, rand, grainSector, index }: { layer: ArtLayer; rand: Rand; grainSector: [number, number]; index: number }) {
  const opposite: [number, number] = [grainSector[1], grainSector[0] + Math.PI * 2]
  switch (layer.kind) {
    case 'base': {
      if (index === 0) return <path d={blobPath(rand, FOOD_R - 6)} fill={layer.color} />
      // A later base layer is a sauce pool spooned beside the grain, not over it.
      const mid = (opposite[0] + opposite[1]) / 2
      const dx = Math.cos(mid) * 26
      const dy = Math.sin(mid) * 26
      return <path d={blobPath(rand, FOOD_R * 0.62)} fill={layer.color} transform={`translate(${dx} ${dy})`} />
    }
    case 'grain':
      return (
        <g>
          {Array.from({ length: 120 }, (_, i) => {
            const p = pointIn(rand, FOOD_R - 4, grainSector)
            return (
              <ellipse key={i} cx={p.x} cy={p.y} rx={5} ry={2.3}
                transform={`rotate(${rand() * 180} ${p.x} ${p.y})`}
                fill={rand() > 0.5 ? layer.color : shade(layer.color, -0.04)}
                stroke={shade(layer.color, -0.12)} strokeWidth={0.5} />
            )
          })}
        </g>
      )
    case 'chunks':
      return (
        <g>
          {Array.from({ length: layer.count ?? 5 }, (_, i) => {
            const p = pointIn(rand, FOOD_R - 18, opposite)
            const w = 22 + rand() * 12
            const h = 15 + rand() * 6
            return (
              <g key={i} transform={`rotate(${rand() * 360} ${p.x} ${p.y})`}>
                <rect x={p.x - w / 2} y={p.y - h / 2} width={w} height={h} rx={6} fill={layer.color}
                  stroke={shade(layer.color, -0.14)} strokeWidth={1} />
                <rect x={p.x - w / 2 + 4} y={p.y - h / 2 + 3} width={w * 0.45} height={3} rx={1.5}
                  fill={shade(layer.color, 0.12)} />
              </g>
            )
          })}
        </g>
      )
    case 'leaves':
      return (
        <g>
          {Array.from({ length: layer.count ?? 5 }, (_, i) => {
            const p = pointIn(rand, FOOD_R - 10)
            const s = 0.8 + rand() * 0.6
            return (
              <g key={i} transform={`translate(${p.x} ${p.y}) rotate(${rand() * 360}) scale(${s})`}>
                <path d="M-11 0 Q0 -9 11 0 Q0 9 -11 0Z" fill={layer.color} />
                <path d="M-9 0 L9 0" stroke={shade(layer.color, 0.18)} strokeWidth={0.9} />
              </g>
            )
          })}
        </g>
      )
    case 'rounds':
      return (
        <g>
          {Array.from({ length: layer.count ?? 6 }, (_, i) => {
            const p = pointIn(rand, FOOD_R - 10)
            const r = 6 + rand() * 6
            return (
              <g key={i}>
                <circle cx={p.x} cy={p.y} r={r} fill={layer.color} stroke={shade(layer.color, -0.12)} strokeWidth={0.8} />
                <circle cx={p.x - r * 0.35} cy={p.y - r * 0.35} r={r * 0.28} fill={shade(layer.color, 0.22)} opacity={0.7} />
              </g>
            )
          })}
        </g>
      )
    case 'strips':
      return (
        <g>
          {Array.from({ length: layer.count ?? 6 }, (_, i) => {
            const p = pointIn(rand, FOOD_R - 22)
            const len = 34 + rand() * 22
            return (
              <rect key={i} x={p.x - len / 2} y={p.y - 3.5} width={len} height={7} rx={3.5}
                transform={`rotate(${rand() * 180} ${p.x} ${p.y})`}
                fill={layer.color} stroke={shade(layer.color, -0.12)} strokeWidth={0.6} />
            )
          })}
        </g>
      )
    case 'dots':
      return (
        <g>
          {Array.from({ length: layer.count ?? 10 }, (_, i) => {
            const p = pointIn(rand, FOOD_R - 6)
            return <circle key={i} cx={p.x} cy={p.y} r={2 + rand() * 1.8} fill={layer.color} />
          })}
        </g>
      )
  }
}

export const PlateArt = memo(function PlateArt({ recipe, className }: { recipe: Recipe; className?: string }) {
  const dish = DISHES[recipe.id]
  if (dish) return <DishSvg recipe={recipe} className={className} />
  const rand = seeded(recipe.id)
  const start = rand() * Math.PI * 2
  const grainSector: [number, number] = [start, start + Math.PI * 1.15]
  const clipId = `plate-${recipe.id}`
  const tilt = (rand() - 0.5) * 30
  return (
    <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" className={className} role="img"
      aria-label={`Illustration of ${recipe.title}`}>
      <rect width="400" height="300" fill={recipe.art.tint} />
      {/* linen texture */}
      <g opacity="0.35" stroke={shade(recipe.art.tint, -0.06)} strokeWidth="1">
        {Array.from({ length: 30 }, (_, i) => <line key={i} x1={0} y1={i * 10 + 2} x2={400} y2={i * 10 + 2} />)}
      </g>
      {/* napkin + fork */}
      <g transform={`rotate(${tilt} 330 70)`}>
        <rect x="292" y="12" width="96" height="120" rx="6" fill="#fffdf8" opacity="0.7" />
        <path d="M340 26 v26 M333 26 v14 a7 7 0 0 0 14 0 v-14 M340 52 v62" stroke="#1f3d2c" strokeOpacity="0.55"
          strokeWidth="3.2" strokeLinecap="round" fill="none" />
      </g>
      <ellipse cx={CX + 6} cy={CY + 10} rx="122" ry="120" fill="#1f3d2c" opacity="0.10" />
      <circle cx={CX} cy={CY} r="120" fill="#fffdf8" />
      <circle cx={CX} cy={CY} r="100" fill="none" stroke="#ece5d6" strokeWidth="2" />
      <clipPath id={clipId}>
        <circle cx={CX} cy={CY} r={FOOD_R + 6} />
      </clipPath>
      <g clipPath={`url(#${clipId})`}>
        {recipe.art.layers.map((layer, i) => (
          <Layer key={i} index={i} layer={layer} rand={rand} grainSector={grainSector} />
        ))}
      </g>
    </svg>
  )
})

function Backdrop({ tint, napkin, tilt }: { tint: string; napkin: boolean; tilt: number }) {
  return (
    <g>
      <rect width="400" height="300" fill={tint} />
      <g opacity="0.35" stroke={shade(tint, -0.06)} strokeWidth="1">
        {Array.from({ length: 30 }, (_, i) => <line key={i} x1={0} y1={i * 10 + 2} x2={400} y2={i * 10 + 2} />)}
      </g>
      {napkin && (
        <g transform={`rotate(${tilt} 330 70)`}>
          <rect x="292" y="12" width="96" height="120" rx="6" fill="#fffdf8" opacity="0.7" />
          <path d="M340 26 v26 M333 26 v14 a7 7 0 0 0 14 0 v-14 M340 52 v62" stroke="#1f3d2c" strokeOpacity="0.55"
            strokeWidth="3.2" strokeLinecap="round" fill="none" />
        </g>
      )}
    </g>
  )
}

function DishSvg({ recipe, className }: { recipe: Recipe; className?: string }) {
  const dish = DISHES[recipe.id]
  const rand = seededDish(recipe.id)
  const ids = makeIds(`dish-${recipe.id}`)
  const tilt = (rand() - 0.5) * 30
  return (
    <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" className={className} role="img"
      aria-label={`Illustration of ${recipe.title}`}>
      <Defs ids={ids} />
      <Backdrop tint={recipe.art.tint} napkin={dish.napkin !== false} tilt={tilt} />
      <VesselBack vessel={dish.vessel} ids={ids} />
      <g clipPath={clipFor(dish.vessel, ids)}>{dish.draw(rand, ids)}</g>
    </svg>
  )
}
