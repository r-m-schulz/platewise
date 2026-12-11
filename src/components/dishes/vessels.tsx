import type { Ids } from './geometry'
import type { Vessel } from './dishes'

const CX = 200
const CY = 150

/** Vessel background (drawn under the food) and the clip area for the food. */
export function VesselBack({ vessel, ids }: { vessel: Vessel; ids: Ids }) {
  switch (vessel) {
    case 'plate':
      return (
        <g>
          <ellipse cx={CX + 6} cy={CY + 10} rx="122" ry="120" fill="#1f3d2c" opacity="0.10" />
          <circle cx={CX} cy={CY} r="120" fill="#fffdf8" />
          <circle cx={CX} cy={CY} r="100" fill="none" stroke="#ece5d6" strokeWidth="2" />
        </g>
      )
    case 'bowl':
      return (
        <g>
          <ellipse cx={CX + 7} cy={CY + 12} rx="120" ry="118" fill="#1f3d2c" opacity="0.13" />
          <circle cx={CX} cy={CY} r="118" fill="#fffdf8" />
          <circle cx={CX} cy={CY} r="118" fill="none" stroke="#ebe3d3" strokeWidth="1.5" />
          <circle cx={CX} cy={CY + 2} r="104" fill="#efe8da" />
          <clipPath id={`${ids.sh}-bowlclip`}><circle cx={CX} cy={CY + 3} r={100} /></clipPath>
        </g>
      )
    case 'pan':
      return (
        <g>
          <g transform="rotate(30 182 150)">
            <rect x={-12} y={138} width={92} height={24} rx={12} fill="#2c2724" />
            <rect x={-4} y={144} width={70} height={6} rx={3} fill="#4a433e" />
          </g>
          <ellipse cx={188} cy={CY + 10} rx="124" ry="122" fill="#1f3d2c" opacity="0.16" />
          <circle cx={182} cy={CY} r="120" fill="#2f2a27" />
          <circle cx={182} cy={CY} r="120" fill="none" stroke="#4d4641" strokeWidth="3" />
          <circle cx={182} cy={CY} r="109" fill="#3a3430" />
          <clipPath id={`${ids.sh}-panclip`}><circle cx={182} cy={CY} r={106} /></clipPath>
        </g>
      )
    case 'tray':
      return (
        <g>
          <rect x={56} y={52} width={300} height={208} rx={18} fill="#1f3d2c" opacity="0.14" />
          <rect x={48} y={44} width={304} height={206} rx={18} fill="#c7c3ba" />
          <rect x={48} y={44} width={304} height={206} rx={18} fill="none" stroke="#a9a49a" strokeWidth="2" />
          <rect x={60} y={56} width={280} height={182} rx={12} fill="#b8b3a9" />
          <path d="M66,62 L334,60 L336,230 L64,233Z" fill="#F3E8D3" />
          <path d="M66,62 L334,60 L336,230 L64,233Z" fill="none" stroke="#e2d4b8" strokeWidth="1.5" />
          <clipPath id={`${ids.sh}-trayclip`}><rect x={64} y={60} width={272} height={172} rx={4} /></clipPath>
        </g>
      )
  }
}
