import { ArrowRight, Check, Clock, MapPin, Navigation, ShoppingBasket } from 'lucide-react'
import { useMemo } from 'react'
import { Notice, PrimaryButton } from '../components/ui'
import { DEMO_ORIGIN } from '../data/stores'
import { demoDistanceKm, recipeAvailability } from '../lib/availability'
import { cx } from '../lib/cx'
import type { Dataset, Store } from '../lib/types'

/** Map canvas: viewBox 0 0 100 75, rendered in a 4:3 box so % positions line up. */
const H = 75
const pos = (p: { x: number; y: number }) => ({ left: `${p.x}%`, top: `${(p.y / H) * 100}%` })

function catalogueCounts(store: Store, ds: Dataset) {
  const products = Object.values(store.products)
  return {
    inStock: products.filter((p) => p.status === 'in-stock').length,
    unavailable: products.filter((p) => p.status === 'out-of-stock' || p.status === 'not-stocked').length,
    unknown:
      products.filter((p) => p.status === 'unknown').length +
      (Object.keys(ds.ingredients).length - products.length),
  }
}

function TownMap({ stores, selectedId, onSelect }: { stores: Store[]; selectedId: string | null; onSelect: (id: string) => void }) {
  const selected = stores.find((s) => s.id === selectedId)
  return (
    <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-[#eef1e5] ring-1 ring-line">
      <svg viewBox={`0 0 100 ${H}`} className="absolute inset-0 size-full" aria-hidden preserveAspectRatio="none">
        {/* harbour */}
        <path d="M100 48 C 88 52, 82 60, 80 75 L 100 75 Z" fill="#d5e5e3" />
        {/* river */}
        <path d="M38 0 C 44 14, 34 24, 44 36 S 62 50, 84 60" fill="none" stroke="#d5e5e3" strokeWidth="5" strokeLinecap="round" />
        {/* park */}
        <rect x="6" y="46" width="24" height="17" rx="5" fill="#d7e3cb" />
        <circle cx="13" cy="53" r="2.2" fill="#c3d5b3" />
        <circle cx="21" cy="57" r="2.6" fill="#c3d5b3" />
        <circle cx="25" cy="50" r="1.8" fill="#c3d5b3" />
        {/* streets */}
        <g stroke="#fffdf8" strokeWidth="2.2" strokeLinecap="round" fill="none">
          <path d="M0 38 H 100" />
          <path d="M24 0 V 75" />
          <path d="M66 20 V 75" />
          <path d="M24 22 H 92" />
          <path d="M50 38 L 50 75" />
          <path d="M0 68 H 66" />
          <path d="M66 64 H 78" />
        </g>
        {/* blocks */}
        <g fill="#e3e8d8">
          <rect x="4" y="6" width="16" height="12" rx="2" />
          <rect x="70" y="4" width="22" height="13" rx="2" />
          <rect x="28" y="42" width="18" height="22" rx="2" />
          <rect x="54" y="26" width="9" height="9" rx="2" />
          <rect x="70" y="26" width="18" height="9" rx="2" />
        </g>
        {selected && (
          <path d={`M${DEMO_ORIGIN.x} ${DEMO_ORIGIN.y} L ${selected.map.x} ${selected.map.y}`}
            stroke="#e5792a" strokeWidth="0.9" strokeDasharray="2 1.6" strokeLinecap="round" />
        )}
        <g fill="#8a958d" fontSize="2.6" fontFamily="Figtree Variable, system-ui, sans-serif" fontWeight="600" letterSpacing="0.2">
          <text x="9" y="66.5">BRAMBLE PARK</text>
          <text x="84" y="70">HARBOUR</text>
          <text x="41.5" y="8" transform="rotate(62 41.5 8)">RIVER BRINDLE</text>
        </g>
      </svg>

      {/* demo start point */}
      <div className="absolute -translate-x-1/2 -translate-y-1/2" style={pos(DEMO_ORIGIN)}>
        <span className="relative grid size-5 place-items-center rounded-full bg-forest ring-4 ring-paper/90">
          <span className="size-1.5 rounded-full bg-paper" />
        </span>
        <span className="absolute bottom-6 left-1/2 -translate-x-1/2 rounded-full bg-paper/95 px-2 py-0.5 text-[10.5px] font-semibold whitespace-nowrap text-forest shadow-card">
          Demo start
        </span>
      </div>

      {stores.map((s) => {
        const active = s.id === selectedId
        return (
          <button key={s.id} type="button" onClick={() => onSelect(s.id)} aria-pressed={active}
            aria-label={`Select ${s.name} on the map`}
            className="absolute -translate-x-1/2 -translate-y-full" style={pos(s.map)}>
            <span className={cx('flex items-center gap-1.5 rounded-full py-1 pr-3 pl-1 text-[12px] font-semibold whitespace-nowrap shadow-float transition',
              active ? 'bg-tangerine text-white' : 'bg-paper text-forest ring-1 ring-line hover:ring-forest')}>
              <span className={cx('grid size-6 place-items-center rounded-full', active ? 'bg-white/20' : 'bg-sage-100')}>
                <ShoppingBasket size={13} />
              </span>
              {s.name}
            </span>
            <span className={cx('mx-auto block h-2 w-0.5', active ? 'bg-tangerine' : 'bg-forest/40')} />
          </button>
        )
      })}

      <span className="absolute top-3 left-3 rounded-full bg-paper/95 px-2.5 py-1 text-[11px] font-semibold tracking-wide text-ochre uppercase shadow-card ring-1 ring-ochre-200">
        Simulated map
      </span>
    </div>
  )
}

export function StoreScreen({
  dataset,
  selectedId,
  onSelect,
  onContinue,
}: {
  dataset: Dataset
  selectedId: string | null
  onSelect: (id: string) => void
  onContinue: () => void
}) {
  const stores = Object.values(dataset.stores)
  const stats = useMemo(
    () =>
      Object.fromEntries(
        stores.map((s) => {
          const fully = dataset.recipes.filter((r) => recipeAvailability(r, dataset, s).allAvailable).length
          return [s.id, { ...catalogueCounts(s, dataset), fully, km: demoDistanceKm(s) }]
        }),
      ),
    [dataset, stores],
  )
  const selected = stores.find((s) => s.id === selectedId) ?? null

  return (
    <div className="mx-auto max-w-xl px-5 pt-6">
      <p className="text-[13px] font-semibold tracking-wide text-tangerine-700 uppercase">Demo stores</p>
      <h1 className="mt-1 font-display text-[30px] leading-[1.1] text-forest">Where will you shop?</h1>
      <p className="mt-3 text-[15px] leading-relaxed text-muted">
        Recipes and your shopping list use this store’s demo products, prices and stock.
      </p>

      <div className="mt-6">
        <TownMap stores={stores} selectedId={selectedId} onSelect={onSelect} />
        <p className="mt-2 text-[12px] text-faint">
          Brindle Bay is a fictional town. Distances are illustrative, from a fixed demo start point, not your location.
        </p>
      </div>

      <div className="mt-5 grid gap-3" role="radiogroup" aria-label="Store">
        {stores.map((s) => {
          const active = s.id === selectedId
          const st = stats[s.id]
          return (
            <button key={s.id} type="button" role="radio" aria-checked={active} onClick={() => onSelect(s.id)}
              data-testid={`store-${s.id}`}
              className={cx('rounded-3xl border p-4 text-left transition active:scale-[0.995]',
                active ? 'border-forest bg-paper shadow-float ring-1 ring-forest' : 'border-line bg-paper hover:border-sage')}>
              <div className="flex items-start gap-3">
                <span className={cx('grid size-11 shrink-0 place-items-center rounded-2xl', active ? 'bg-forest text-ivory' : 'bg-sage-100 text-forest')}>
                  <ShoppingBasket size={20} />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[17px] font-semibold text-forest">{s.name}</p>
                    <span aria-hidden className={cx('grid size-6 shrink-0 place-items-center rounded-full border-2',
                      active ? 'border-tangerine bg-tangerine text-white' : 'border-line-strong')}>
                      {active && <Check size={13} strokeWidth={3} />}
                    </span>
                  </div>
                  <p className="text-[13px] text-muted">{s.format} · {s.blurb}</p>
                  <div className="mt-2 space-y-1 text-[13px] text-ink/80">
                    <p className="flex items-center gap-1.5"><MapPin size={14} className="shrink-0 text-faint" />{s.address}</p>
                    <p className="flex items-center gap-1.5"><Clock size={14} className="shrink-0 text-faint" />{s.hours}</p>
                    <p className="flex items-center gap-1.5"><Navigation size={14} className="shrink-0 text-faint" />
                      <span className="tabular">≈ {st.km.toFixed(1)} km</span> from demo start
                    </p>
                  </div>
                </div>
              </div>
              <dl className="tabular mt-3 grid grid-cols-3 gap-2 border-t border-line pt-3 text-center">
                <div><dt className="text-[11px] text-muted">In stock</dt><dd className="text-[17px] font-semibold text-forest">{st.inStock}</dd></div>
                <div><dt className="text-[11px] text-muted">Unavailable</dt><dd className="text-[17px] font-semibold text-berry">{st.unavailable}</dd></div>
                <div><dt className="text-[11px] text-muted">No stock info</dt><dd className="text-[17px] font-semibold text-ochre">{st.unknown}</dd></div>
              </dl>
              <p className="mt-2 text-center text-[12.5px] text-muted">
                <span className="tabular font-semibold text-forest">{st.fully} of {dataset.recipes.length}</span> recipes fully in stock here
              </p>
            </button>
          )
        })}
      </div>

      <div className="mt-6">
        <Notice tone="caution" title="Simulated stores and stock">
          Both stores, their locations, products, prices and stock levels are invented for this prototype.
          No GPS, retailer data or real-time stock is used. Always check in store.
        </Notice>
      </div>

      <div className="sticky bottom-16 z-10 -mx-5 mt-2 bg-gradient-to-t from-ivory from-70% to-ivory/0 px-5 pt-6 pb-4 md:bottom-0">
        <PrimaryButton type="button" className="w-full" onClick={onContinue} disabled={!selected}>
          {selected ? <>Continue with {selected.name} <ArrowRight size={18} /></> : 'Choose a store'}
        </PrimaryButton>
      </div>
    </div>
  )
}
