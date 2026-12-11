import type { ReactNode } from 'react'
import {
  At, BlackBean, BreadSlice, Broccoli, Cannellini, CherryTomato, ChickenSlice, ChickenStrip, Chickpea,
  CitrusWedge, CornKernel, Courgette, Dust, Egg, FetaCrumble, Fusilli, GreenBean, HalloumiSlice, HerbFleck,
  KidneyBean, LemonSlice, Mince, MushroomSlice, OatFlakes, OnionSliver, OnionWedge, Pea,
  PepperChunk, PepperStrip, PotatoHalf, Prawn, Rice, RisottoGrains, Raspberry, Blueberry, SalmonFillet,
  Shreds, SpinachLeaf, SpringOnionRing, Strands, SweetPotatoCube, TofuCube, TunaFlake, WrapHalf,
} from './food'
import { blob, type Ids, noodlePath, type Rand, scatter } from './geometry'

/**
 * Hand-composed dish illustrations, one per demo recipe. Each composition
 * places recognisable ingredients from that recipe on a suitable vessel
 * (plate, bowl, pan or tray). Deterministic: same recipe, same picture.
 */

export type Vessel = 'plate' | 'bowl' | 'pan' | 'tray'

export interface Dish {
  vessel: Vessel
  /** Show the napkin and fork in the corner. */
  napkin?: boolean
  draw: (rand: Rand, ids: Ids) => ReactNode
}

const CX = 200
const CY = 150
const deg = (d: number) => (d * Math.PI) / 180

/** Place one item per scattered point. */
const many = (
  rand: Rand, n: number, cx: number, cy: number, rx: number, ry: number,
  item: (i: number, j: number) => ReactNode, opts: { sector?: [number, number]; s?: [number, number]; filter?: string } = {},
) =>
  scatter(rand, n, cx, cy, rx, ry, opts.sector).map((p, i) => {
    const [s0, s1] = opts.s ?? [1, 1]
    return (
      <At key={i} x={p.x} y={p.y} r={p.r} s={s0 + p.j * (s1 - s0)} filter={opts.filter}>
        {item(i, p.j)}
      </At>
    )
  })

export const DISHES: Record<string, Dish> = {
  'salmon-potatoes-beans': {
    vessel: 'plate',
    draw: (rand, ids) => (
      <g>
        {/* green bean bundle */}
        <g transform="translate(240 198) rotate(-24)" filter={`url(#${ids.sh})`}>
          {[-21, -15, -9, -3, 3, 9, 15, 21].map((y, i) => (
            <At key={y} x={(rand() - 0.5) * 10} y={y} r={(rand() - 0.5) * 5}>
              <GreenBean len={64 + (i % 3) * 5} color={i % 2 ? '#4E8B3A' : '#5A9842'} />
            </At>
          ))}
        </g>
        {/* roasted baby potatoes */}
        {([[128, 176, -20, 0], [152, 166, 30, 0], [170, 190, 10, 0], [144, 200, -40, 0], [120, 200, 15, 1],
          [162, 214, 50, 0], [112, 180, 70, 1], [188, 210, -10, 0]] as const).map(([x, y, r, w], i) => (
          <At key={i} x={x} y={y} r={r} s={0.95 + (i % 3) * 0.06} filter={ids.sh}><PotatoHalf ids={ids} whole={w === 1} /></At>
        ))}
        <Dust rand={rand} cx={150} cy={190} rx={38} ry={26} n={18} color="#3E7A33" size={1.3} />
        {/* salmon with lemon slices */}
        <At x={212} y={118} r={-8} s={0.95} filter={ids.sh}><SalmonFillet ids={ids} /></At>
        <At x={190} y={110} r={10} filter={ids.shLo}><LemonSlice r={13.5} /></At>
        <At x={222} y={104} r={40} filter={ids.shLo}><LemonSlice r={12.5} /></At>
        {many(rand, 9, 214, 124, 44, 20, () => <HerbFleck color="#3F7A30" />, { s: [0.9, 1.4] })}
      </g>
    ),
  },

  'soy-ginger-chicken-bowl': {
    vessel: 'bowl',
    draw: (rand, ids) => (
      <g>
        <Rice rand={rand} ids={ids} cx={164} cy={156} rx={62} ry={74} />
        {/* broccoli */}
        {([[236, 196, -10], [262, 168, 20], [212, 214, 30], [264, 204, -30]] as const).map(([x, y, r], i) => (
          <At key={i} x={x} y={y} r={r} s={1.05} filter={ids.sh}><Broccoli /></At>
        ))}
        {/* sliced glazed chicken breast, fanned */}
        <g transform="translate(232 120) rotate(-28)">
          {[-3, -2, -1, 0, 1, 2, 3].map((i) => (
            <At key={i} x={i * 3} y={i * 10.5} r={i * 2.5} s={1.02 - Math.abs(i) * 0.03} filter={ids.shLo}><ChickenSlice /></At>
          ))}
          <path d="M-14,-30 C-6,-10 -10,12 -2,34" stroke="#5A2B12" strokeWidth={2.6} strokeOpacity={0.6} fill="none" strokeLinecap="round" />
          <path d="M8,-28 C12,-6 6,14 14,32" stroke="#5A2B12" strokeWidth={1.8} strokeOpacity={0.5} fill="none" strokeLinecap="round" />
        </g>
        {many(rand, 14, 205, 145, 80, 70, () => <SpringOnionRing />, { s: [0.8, 1.1] })}
        <Dust rand={rand} cx={236} cy={124} rx={30} ry={34} n={14} color="#F1D9A6" size={1.1} />
      </g>
    ),
  },

  'protein-overnight-oats': {
    vessel: 'bowl',
    draw: (rand, ids) => (
      <g>
        <circle cx={CX} cy={CY + 2} r={100} fill="#E6D7B8" />
        <OatFlakes rand={rand} cx={CX} cy={CY + 2} rx={96} ry={96} n={330} />
        <circle cx={CX} cy={CY + 2} r={98} fill={`url(#${ids.dome})`} opacity={0.5} />
        {/* yogurt dollop */}
        <path d={blob(rand, 168, 128, 34, 28, 10, 0.18)} fill="#FBF8F1" filter={`url(#${ids.shLo})`} />
        <path d="M150,124 C160,114 180,116 184,128 C178,138 160,136 158,128" stroke="#E7DFCF" strokeWidth={2} fill="none" strokeLinecap="round" />
        {/* spoonful of peanut butter */}
        <g filter={`url(#${ids.shLo})`}>
          <path d={blob(rand, 176, 196, 22, 17, 10, 0.16)} fill="#B9793A" />
        </g>
        <path d="M164,194 C170,188 182,188 186,196" stroke="#8E5626" strokeWidth={1.6} fill="none" strokeLinecap="round" />
        <path d="M164,188 C170,184 178,183 184,186" stroke="#E2B27A" strokeWidth={2.2} fill="none" strokeLinecap="round" opacity={0.85} />
        {/* berries */}
        {([[232, 122], [252, 144], [222, 150], [244, 102], [210, 104]] as const).map(([x, y], i) => (
          <At key={`r${i}`} x={x} y={y} r={i * 40} s={1.15} filter={ids.shLo}><Raspberry /></At>
        ))}
        {([[238, 136], [216, 128], [258, 122], [228, 98], [202, 142], [248, 160], [266, 140], [190, 102], [230, 166]] as const).map(([x, y], i) => (
          <At key={`b${i}`} x={x} y={y} r={i * 70} filter={ids.shLo}><Blueberry /></At>
        ))}
        {many(rand, 6, 150, 200, 30, 14, () => <Blueberry />, { s: [0.85, 1], filter: ids.shLo })}
      </g>
    ),
  },

  'turkey-chilli': {
    vessel: 'bowl',
    draw: (rand, ids) => (
      <g>
        <path d={blob(rand, 222, 152, 74, 82, 12, 0.08)} fill="#9A3A22" />
        <path d={blob(rand, 222, 152, 70, 78, 12, 0.1)} fill={`url(#${ids.dome})`} />
        <Mince rand={rand} cx={226} cy={152} rx={62} ry={72} n={90} />
        {many(rand, 11, 228, 150, 58, 66, () => <KidneyBean />, { s: [1.05, 1.25], filter: ids.shLo })}
        {many(rand, 10, 226, 150, 60, 66, (i) => <rect x={-2} y={-2} width={4} height={4} rx={1} fill={i % 2 ? '#E9CFA9' : '#F0DDBF'} opacity={0.85} />)}
        <Dust rand={rand} cx={226} cy={152} rx={60} ry={68} n={30} color="#6E1F12" size={0.9} />
        <Rice rand={rand} ids={ids} cx={146} cy={150} rx={46} ry={64} />
      </g>
    ),
  },

  'lentil-spinach-dal': {
    vessel: 'bowl',
    draw: (rand, ids) => (
      <g>
        <path d={blob(rand, 220, 152, 76, 84, 12, 0.06)} fill="#DC9B34" />
        <Dust rand={rand} cx={222} cy={152} rx={68} ry={76} n={140} color="#EDB650" size={1.7} />
        <Dust rand={rand} cx={222} cy={152} rx={68} ry={76} n={60} color="#C1802A" size={1.3} />
        <path d="M186,120 C214,104 252,118 250,146 C248,170 220,178 204,166 C192,156 204,140 222,146" stroke="#F7EBD0" strokeWidth={4} strokeOpacity={0.7} fill="none" strokeLinecap="round" />
        {many(rand, 6, 228, 158, 52, 58, (i) => <SpinachLeaf color={i % 2 ? '#2F6A2C' : '#3A7633'} />, { s: [0.9, 1.3], filter: ids.shLo })}
        {many(rand, 9, 222, 150, 56, 62, () => <path d="M-3,-2 C0,-4 4,-2 3,1 C1,4 -3,3 -3,-2Z" fill="#C2341F" opacity={0.85} />)}
        {many(rand, 10, 222, 150, 60, 66, () => <ellipse rx={4} ry={2.4} fill="#B7471B" opacity={0.55} />)}
        <Rice rand={rand} ids={ids} cx={144} cy={150} rx={44} ry={62} />
      </g>
    ),
  },

  'tuna-bean-pasta-salad': {
    vessel: 'bowl',
    draw: (rand, ids) => (
      <g>
        <circle cx={CX} cy={CY + 2} r={100} fill="#D9B864" />
        {many(rand, 12, CX, CY, 86, 86, (i) => <SpinachLeaf color={i % 2 ? '#2F6A2C' : '#3A7633'} />, { s: [1.1, 1.5] })}
        {many(rand, 80, CX, CY, 94, 94, () => <Fusilli />, { s: [0.95, 1.1], filter: ids.shLo })}
        {many(rand, 13, CX, CY, 74, 74, () => <Cannellini />, { s: [1, 1.2], filter: ids.shLo })}
        {many(rand, 8, CX, CY, 66, 66, () => <TunaFlake rand={rand} />, { s: [1, 1.3], filter: ids.shLo })}
        {many(rand, 7, CX, CY, 76, 76, () => <CherryTomato half />, { s: [1.05, 1.25], filter: ids.shLo })}
        {many(rand, 8, CX, CY, 76, 76, () => <OnionSliver />, { s: [0.9, 1.2] })}
        {many(rand, 4, CX, CY, 70, 70, () => <SpinachLeaf color="#2F6A2C" s={0.75} />, { filter: ids.shLo })}
        <At x={268} y={196} r={-40} s={0.9} filter={ids.sh}><CitrusWedge peel="#EDC22E" flesh="#F8DF64" /></At>
        <Dust rand={rand} cx={CX} cy={CY} rx={80} ry={80} n={26} color="#3B2A1C" size={0.8} />
      </g>
    ),
  },

  'tofu-noodle-stir-fry': {
    vessel: 'bowl',
    draw: (rand, ids) => {
      const noodles = Array.from({ length: 64 }, () => {
        const a = rand() * Math.PI * 2
        const r = Math.sqrt(rand()) * 92
        const len = 70 + rand() * 60
        const ang = rand() * Math.PI * 2
        // centre each strand on its point so the bowl is evenly covered
        return noodlePath(rand, CX + Math.cos(a) * r - (Math.cos(ang) * len) / 2, CY + Math.sin(a) * r - (Math.sin(ang) * len) / 2, len, ang)
      })
      return (
        <g>
          <circle cx={CX} cy={CY + 2} r={100} fill="#A9782F" />
          <g fill="none" strokeLinecap="round">
            {noodles.map((d, i) => (
              <g key={i}>
                <path d={d} stroke="#B98A3A" strokeWidth={5.4} transform="translate(0.6 1)" />
                <path d={d} stroke={i % 3 ? '#E8C06A' : '#EFCB7C'} strokeWidth={4.2} />
                <path d={d} stroke="#fff" strokeOpacity={0.25} strokeWidth={1.1} transform="translate(-0.5 -0.6)" />
              </g>
            ))}
          </g>
          {many(rand, 5, CX, CY, 64, 64, () => <PepperStrip color="#D63D2B" len={30} />, { filter: ids.shLo })}
          {many(rand, 6, CX, CY, 66, 66, () => <PepperStrip color="#EB8A31" len={22} />, { filter: ids.shLo })}
          {many(rand, 4, CX, CY, 62, 62, () => <GreenBean len={30} color="#6BA545" />, { filter: ids.shLo })}
          {([[174, 128, 10], [196, 116, 35], [214, 136, -15], [186, 150, 60], [222, 112, 20], [204, 160, 5], [164, 154, -30]] as const).map(([x, y, r], i) => (
            <At key={i} x={x} y={y} r={r} s={1.15} filter={ids.sh}><TofuCube /></At>
          ))}
          {many(rand, 12, CX, CY, 76, 76, () => <SpringOnionRing />, { s: [0.8, 1] })}
        </g>
      )
    },
  },

  'feta-shakshuka': {
    vessel: 'pan',
    napkin: false,
    draw: (rand, ids) => (
      <g>
        <g clipPath={`url(#${ids.sh}-panclip)`}>
          <circle cx={182} cy={CY} r={106} fill="#BC3B27" />
          {many(rand, 34, 182, CY, 96, 96, () => <path d="M-5,-3 C-1,-6 5,-4 5,0 C4,4 -2,5 -5,2Z" fill="#A02A1A" opacity={0.75} />, { s: [0.8, 1.6] })}
          {many(rand, 22, 182, CY, 96, 96, () => <path d="M-4,-2 C0,-4 4,-2 3,1 C1,3 -3,3 -4,-2Z" fill="#DC5A3A" opacity={0.8} />, { s: [0.8, 1.5] })}
          {many(rand, 6, 182, CY, 88, 88, () => <PepperStrip color="#B9301F" len={26} />)}
          {many(rand, 4, 182, CY, 88, 88, () => <PepperStrip color="#E2A12A" len={24} />)}
          {many(rand, 6, 182, CY, 86, 86, () => <OnionSliver red={false} />)}
        </g>
        {([[150, 116], [216, 110], [152, 188], [220, 184]] as const).map(([x, y], i) => (
          <At key={i} x={x} y={y} r={i * 50} s={1.05} filter={ids.sh}><Egg rand={rand} ids={ids} inSauce /></At>
        ))}
        {many(rand, 14, 184, 150, 80, 80, () => <FetaCrumble rand={rand} />, { s: [0.9, 1.4], filter: ids.shLo })}
        <Dust rand={rand} cx={184} cy={150} rx={86} ry={86} n={40} color="#7A1F10" size={0.9} />
        <At x={336} y={210} r={-14} s={1.05} filter={ids.sh}><BreadSlice /></At>
        <At x={356} y={168} r={12} s={0.95} filter={ids.sh}><BreadSlice /></At>
      </g>
    ),
  },

  'cottage-cheese-omelette': {
    vessel: 'plate',
    draw: (rand, ids) => {
      const moon = 'M-82,0 A82,82 0 0 1 82,0 C56,7 -56,7 -82,0Z'
      return (
        <g>
          {/* spinach and tomato side */}
          {([[238, 200, 20], [262, 182, 80], [252, 214, -40], [224, 222, 130], [272, 204, 10]] as const).map(([x, y, r], i) => (
            <At key={`s${i}`} x={x} y={y} r={r} s={1.5} filter={ids.shLo}><SpinachLeaf color={i % 2 ? '#2F6A2C' : '#3B7734'} /></At>
          ))}
          {([[246, 196, 1], [268, 190, 0], [234, 216, 1], [260, 218, 1], [278, 210, 0]] as const).map(([x, y, h], i) => (
            <At key={`t${i}`} x={x} y={y} r={i * 70} s={1.25} filter={ids.sh}><CherryTomato half={h === 1} /></At>
          ))}
          <g transform="translate(180 138) rotate(-12)">
            {[-58, -30, 4, 36].map((x, i) => (
              <At key={x} x={x} y={12} r={80 + i * 22} s={1.4}><SpinachLeaf color={i % 2 ? '#2F6A2C' : '#3B7734'} /></At>
            ))}
            {/* cottage cheese spilling from the fold */}
            {Array.from({ length: 24 }, (_, i) => {
              const x = -64 + (i % 12) * 11 + (rand() - 0.5) * 5
              const y = 6 + (i < 12 ? 3 : 10) + rand() * 5
              return <path key={i} d={blob(rand, x, y, 5.5 + rand() * 2, 4.5 + rand() * 1.5, 7, 0.4)} fill="#FCFAF3" stroke="#E2DAC6" strokeWidth={0.7} />
            })}
            <g filter={`url(#${ids.sh})`}>
              <path d={moon} fill="#F2C957" />
              <path d={moon} fill={`url(#${ids.dome})`} />
              {[[-34, -34, 10, 5], [12, -54, 8, 4], [40, -26, 11, 5], [-58, -12, 7, 4], [-8, -18, 9, 4], [58, -10, 7, 3], [-20, -58, 7, 3]].map(([x, y, rx, ry], i) => (
                <ellipse key={i} cx={x} cy={y} rx={rx} ry={ry} fill="#D2943A" opacity={0.4} transform={`rotate(${i * 30} ${x} ${y})`} />
              ))}
              <path d="M-80,0 C-56,6 56,6 80,0" stroke="#E0AE45" strokeWidth={2.6} fill="none" />
            </g>
          </g>
          <Dust rand={rand} cx={176} cy={110} rx={60} ry={28} n={26} color="#3B2A1C" size={0.8} />
          {many(rand, 6, 176, 108, 50, 22, () => <HerbFleck color="#3F7A30" />, { s: [0.8, 1.1] })}
        </g>
      )
    },
  },

  'chickpea-halloumi-traybake': {
    vessel: 'tray',
    napkin: false,
    draw: (rand, ids) => (
      <g>
        {many(rand, 6, CX, CY, 118, 70, () => <OnionWedge />, { s: [1, 1.2], filter: ids.shLo })}
        {many(rand, 10, CX, CY, 118, 72, () => <Courgette />, { s: [1.1, 1.3], filter: ids.shLo })}
        {many(rand, 6, CX, CY, 116, 70, () => <PepperChunk color="#D23C2B" />, { s: [0.95, 1.15], filter: ids.shLo })}
        {many(rand, 5, CX, CY, 116, 70, () => <PepperChunk color="#E9A92E" />, { s: [0.95, 1.15], filter: ids.shLo })}
        {many(rand, 38, CX, CY, 122, 76, () => <Chickpea />, { s: [1, 1.15], filter: ids.shLo })}
        {([[150, 118, -20], [208, 104, 15], [258, 132, -10], [176, 176, 25], [236, 182, -25], [126, 164, 40]] as const).map(([x, y, r], i) => (
          <At key={i} x={x} y={y} r={r} s={1.1} filter={ids.sh}><HalloumiSlice /></At>
        ))}
        {many(rand, 14, CX, CY, 110, 66, () => <path d="M-4,-1 C-1,-3 3,-2 4,0 C2,2 -2,2 -4,-1Z" fill="#B72E1C" opacity={0.8} />, { s: [0.9, 1.6] })}
        {many(rand, 10, CX, CY, 110, 66, () => <HerbFleck color="#3F7A30" />)}
      </g>
    ),
  },

  'beef-bolognese': {
    vessel: 'plate',
    draw: (rand, ids) => (
      <g>
        <g filter={`url(#${ids.shLo})`}>
          <Strands rand={rand} cx={CX} cy={CY + 2} rMin={22} rMax={76} n={44} color="#C99A57" wobble={3.5} />
        </g>
        <g filter={`url(#${ids.sh})`}>
          <path d={blob(rand, 206, 140, 46, 40, 11, 0.2)} fill="#8E321D" />
        </g>
        <path d={blob(rand, 206, 140, 42, 36, 11, 0.1)} fill={`url(#${ids.dome})`} />
        <Mince rand={rand} cx={206} cy={140} rx={38} ry={32} n={70} colors={['#6A2616', '#7E301C', '#9B3D24', '#5A1F12']} />
        {many(rand, 10, 206, 140, 34, 28, () => <path d="M-3,-2 C0,-4 4,-2 3,1 C1,3 -3,3 -3,-2Z" fill="#6B4A32" />)}
        <g filter={`url(#${ids.shLo})`}>
          <Strands rand={rand} cx={CX} cy={CY + 2} rMin={58} rMax={80} n={10} color="#C99A57" wobble={3} />
        </g>
        <Shreds rand={rand} cx={204} cy={136} rx={36} ry={30} n={46} />
        <Dust rand={rand} cx={206} cy={140} rx={40} ry={34} n={14} color="#2a1a10" size={0.7} />
      </g>
    ),
  },

  'mushroom-pea-risotto': {
    vessel: 'bowl',
    draw: (rand, ids) => (
      <g>
        <circle cx={CX} cy={CY + 2} r={100} fill="#E6D4A8" />
        <RisottoGrains rand={rand} cx={CX} cy={CY + 2} rx={94} ry={94} n={330} />
        <circle cx={CX} cy={CY + 2} r={96} fill={`url(#${ids.dome})`} opacity={0.6} />
        {many(rand, 9, CX, CY, 70, 70, () => <MushroomSlice />, { s: [1.1, 1.35], filter: ids.shLo })}
        {many(rand, 22, CX, CY, 78, 78, () => <Pea />, { s: [0.95, 1.1], filter: ids.shLo })}
        <Shreds rand={rand} cx={CX} cy={CY} rx={70} ry={70} n={40} />
        <Dust rand={rand} cx={CX} cy={CY} rx={76} ry={76} n={26} color="#2a1a10" size={0.8} />
      </g>
    ),
  },

  'chicken-fajita-wraps': {
    vessel: 'plate',
    draw: (rand, ids) => (
      <g>
        {/* yogurt and lime dip */}
        <g filter={`url(#${ids.sh})`}>
          <circle cx={124} cy={190} r={25} fill="#FFFDF8" />
          <circle cx={124} cy={190} r={25} fill="none" stroke="#E6DECE" strokeWidth={1.4} />
        </g>
        <circle cx={124} cy={190} r={19.5} fill="#F8F4EA" />
        <path d="M112,186 C118,178 132,180 134,190 C130,198 118,198 116,190" stroke="#E3DACA" strokeWidth={2} fill="none" strokeLinecap="round" />
        <Dust rand={rand} cx={124} cy={190} rx={12} ry={12} n={12} color="#B5401F" size={0.8} />
        {/* spilled filling */}
        {many(rand, 4, 140, 132, 18, 16, () => <ChickenStrip />, { filter: ids.shLo })}
        {many(rand, 3, 142, 128, 18, 16, () => <PepperStrip color="#D8402F" len={22} />, { filter: ids.shLo })}
        {many(rand, 2, 142, 130, 18, 16, () => <PepperStrip color="#E9B83E" len={20} />, { filter: ids.shLo })}
        {/* wrap halves, cut sides showing the filling */}
        <At x={222} y={116} r={160} s={1.05} filter={ids.sh}><WrapHalf rand={rand} /></At>
        <At x={208} y={176} r={-20} s={1.05} filter={ids.sh}><WrapHalf rand={rand} /></At>
        <At x={262} y={214} r={-150} s={0.9} filter={ids.sh}><CitrusWedge /></At>
        <At x={150} y={232} r={-200} s={0.8} filter={ids.sh}><CitrusWedge /></At>
      </g>
    ),
  },

  'black-bean-burrito-bowl': {
    vessel: 'bowl',
    draw: (rand, ids) => (
      <g>
        <circle cx={CX} cy={CY + 2} r={100} fill="#EEE5D2" />
        <Rice rand={rand} ids={ids} cx={CX} cy={CY} rx={98} ry={98} sector={[deg(110), deg(232)]} density={2.2} />
        {many(rand, 70, CX, CY, 96, 96, () => <BlackBean />, { sector: [deg(234), deg(312)], filter: ids.shLo })}
        {many(rand, 22, CX, CY, 92, 92, () => <SweetPotatoCube />, { sector: [deg(316), deg(392)], s: [1, 1.15], filter: ids.shLo })}
        {many(rand, 110, CX, CY, 96, 96, () => <CornKernel />, { sector: [deg(34), deg(108)], filter: ids.shLo })}
        <Dust rand={rand} cx={248} cy={150} rx={36} ry={44} n={30} color="#A3381B" size={0.9} />
        <At x={CX - 2} y={CY + 2} r={-30} s={1.05} filter={ids.sh}><CitrusWedge /></At>
        {many(rand, 16, CX, CY, 56, 56, () => <SpringOnionRing />, { s: [0.8, 1.05] })}
      </g>
    ),
  },

  'prawn-pea-fried-rice': {
    vessel: 'plate',
    draw: (rand, ids) => (
      <g>
        <g filter={`url(#${ids.shLo})`}>
          <Rice rand={rand} ids={ids} cx={CX} cy={CY + 2} rx={84} ry={80} color="#EBD39C" density={1.1} />
        </g>
        {many(rand, 14, CX, CY, 68, 64, () => <path d={blob(rand, 0, 0, 6, 4.4, 7, 0.45)} fill="#F6D35A" stroke="#E5B83A" strokeWidth={0.6} />, { s: [0.9, 1.4] })}
        {many(rand, 26, CX, CY, 72, 68, () => <Pea />, { s: [0.9, 1.05], filter: ids.shLo })}
        {([[170, 118, 20], [226, 112, -40], [250, 158, 70], [160, 170, 150], [206, 152, 100], [224, 196, -120], [176, 206, 200]] as const).map(([x, y, r], i) => (
          <At key={i} x={x} y={y} r={r} s={1.25} filter={ids.sh}><Prawn /></At>
        ))}
        {many(rand, 16, CX, CY, 74, 70, () => <SpringOnionRing />, { s: [0.8, 1.05] })}
      </g>
    ),
  },
}

export function clipFor(vessel: Vessel, ids: Ids): string | undefined {
  if (vessel === 'bowl') return `url(#${ids.sh}-bowlclip)`
  if (vessel === 'tray') return `url(#${ids.sh}-trayclip)`
  return undefined // plate: food may sit on the rim; pan clips its own sauce
}
