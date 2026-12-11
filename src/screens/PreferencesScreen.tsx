import { Beef, ChevronRight, Leaf, ShoppingBasket, Sparkles, WheatOff } from 'lucide-react'
import type { CSSProperties } from 'react'
import { PrimaryButton, Segmented, Stepper, Switch } from '../components/ui'
import { cx } from '../lib/cx'
import { formatEuro } from '../lib/format'
import { RULES } from '../lib/recommend'
import { demoDistanceKm } from '../lib/availability'
import type { Dataset, DietGoal, Preferences } from '../lib/types'

const GOALS: Array<{ id: DietGoal; title: string; detail: string; icon: typeof Beef }> = [
  { id: 'any', title: 'No preference', detail: 'Show every recipe', icon: Sparkles },
  { id: 'high-protein', title: 'High protein', detail: `${RULES.highProteinMin} g+ protein per serving`, icon: Beef },
  { id: 'vegetarian', title: 'Vegetarian', detail: 'No meat or fish', icon: Leaf },
  { id: 'gluten-free', title: 'Gluten-free', detail: 'Complete allergen data only', icon: WheatOff },
]

const PRESETS = [2, 3, 5]

export function PreferencesScreen({
  prefs,
  dataset,
  onChange,
  matchCount,
  onSubmit,
  onChangeStore,
}: {
  prefs: Preferences
  dataset: Dataset
  onChange: (patch: Partial<Preferences>) => void
  matchCount: number
  onSubmit: () => void
  onChangeStore: () => void
}) {
  const store = prefs.storeId ? (dataset.stores[prefs.storeId] ?? null) : null
  const fill = ((prefs.maxBudget - RULES.budgetMin) / (RULES.budgetMax - RULES.budgetMin)) * 100

  return (
    <div className="mx-auto max-w-xl px-5 pt-6">
      <h1 className="font-display text-[30px] leading-[1.1] tracking-[-0.01em] text-forest">
        Good food that fits your goal and your budget.
      </h1>
      <p className="mt-3 max-w-[34ch] text-[15px] leading-relaxed text-muted">
        Pick a store and a few preferences. We’ll rank recipes from our demo collection and turn your pick into a shopping list.
      </p>

      <button type="button" onClick={onChangeStore} data-testid="plan-store"
        className="mt-6 flex w-full items-center gap-3 rounded-2xl border border-line bg-paper p-3.5 text-left shadow-card transition hover:border-sage">
        <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-sage-100 text-forest">
          <ShoppingBasket size={20} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[12px] font-semibold tracking-wide text-muted uppercase">Shopping at · simulated</span>
          {store ? (
            <>
              <span className="block truncate text-[16px] font-semibold text-forest">{store.name}</span>
              <span className="block truncate text-[12.5px] text-muted">{store.format} · ≈ {demoDistanceKm(store).toFixed(1)} km</span>
            </>
          ) : (
            <span className="block text-[16px] font-semibold text-forest">Choose a demo store</span>
          )}
        </span>
        <span className="flex items-center gap-0.5 text-[13px] font-semibold text-tangerine-700">
          Change <ChevronRight size={16} />
        </span>
      </button>

      <form
        className="mt-8 space-y-8"
        onSubmit={(e) => {
          e.preventDefault()
          onSubmit()
        }}
      >
        <fieldset>
          <legend className="mb-3 font-display text-[20px] text-forest">Dietary goal</legend>
          <div className="grid grid-cols-2 gap-2.5" role="radiogroup" aria-label="Dietary goal">
            {GOALS.map((g) => {
              const active = prefs.goal === g.id
              const Icon = g.icon
              return (
                <button key={g.id} type="button" role="radio" aria-checked={active}
                  onClick={() => onChange({ goal: g.id })}
                  className={cx(
                    'relative flex flex-col items-start gap-2.5 rounded-2xl border p-3.5 text-left transition active:scale-[0.99]',
                    active ? 'border-forest bg-forest text-ivory shadow-float' : 'border-line bg-paper hover:border-sage',
                  )}>
                  <span className={cx('grid size-10 shrink-0 place-items-center rounded-full',
                    active ? 'bg-ivory/12 text-sage-100' : 'bg-sage-100 text-forest')}>
                    <Icon size={19} />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[15px] leading-tight font-semibold">{g.title}</span>
                    <span className={cx('mt-0.5 block text-[12.5px] leading-snug', active ? 'text-ivory/75' : 'text-muted')}>{g.detail}</span>
                  </span>
                  <span aria-hidden className={cx('absolute top-3.5 right-3.5 grid size-5 shrink-0 place-items-center rounded-full border-2',
                    active ? 'border-tangerine bg-tangerine' : 'border-line-strong')}>
                    {active && <span className="size-2 animate-pop rounded-full bg-paper" />}
                  </span>
                </button>
              )
            })}
          </div>
        </fieldset>

        <fieldset>
          <legend className="sr-only">Budget per serving</legend>
          <div className="flex items-end justify-between">
            <div>
              <p className="font-display text-[20px] text-forest">Budget per serving</p>
              <p className="text-[13px] text-muted">Estimated ingredient cost, not live prices</p>
            </div>
            <output className="tabular text-[32px] leading-none font-semibold tracking-tight text-forest" htmlFor="budget">
              {formatEuro(prefs.maxBudget)}
            </output>
          </div>
          <input id="budget" type="range" className="pw-range mt-3" style={{ '--fill': `${fill}%` } as CSSProperties}
            min={RULES.budgetMin} max={RULES.budgetMax} step={RULES.budgetStep} value={prefs.maxBudget}
            aria-label="Maximum budget per serving in euros"
            aria-valuetext={formatEuro(prefs.maxBudget)}
            onChange={(e) => onChange({ maxBudget: Number(e.target.value) })} />
          <div className="mt-1 flex items-center justify-between text-[12px] text-faint">
            <span>{formatEuro(RULES.budgetMin)}</span>
            <div className="flex gap-2">
              {PRESETS.map((p) => (
                <button key={p} type="button" onClick={() => onChange({ maxBudget: p })}
                  className={cx('min-h-9 rounded-full px-3 text-[13px] font-semibold transition',
                    prefs.maxBudget === p ? 'bg-tangerine-50 text-tangerine-700 ring-1 ring-tangerine/40' : 'text-muted ring-1 ring-line hover:text-forest')}>
                  {formatEuro(p).replace('.00', '')}
                </button>
              ))}
            </div>
            <span>{formatEuro(RULES.budgetMax)}</span>
          </div>
        </fieldset>

        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="font-display text-[20px] text-forest">Servings</p>
            <p className="text-[13px] text-muted">Scales quantities and the shopping list</p>
          </div>
          <Stepper label="Servings" value={prefs.servings} onChange={(servings) => onChange({ servings })} />
        </div>

        <fieldset>
          <legend className="mb-1 font-display text-[20px] text-forest">Time to cook</legend>
          <p className="mb-3 text-[13px] text-muted">Optional. Active preparation and cooking time</p>
          <Segmented<number | null>
            label="Maximum preparation time"
            value={prefs.maxPrep}
            onChange={(maxPrep) => onChange({ maxPrep })}
            options={[
              { value: null, label: 'Any' },
              { value: 15, label: '15 min' },
              { value: 30, label: '30 min' },
              { value: 45, label: '45 min' },
            ]}
          />
        </fieldset>

        <div className="-mt-3 rounded-2xl border border-line bg-paper px-4">
          <Switch
            label="Only recipes fully in stock"
            description={store
              ? `Hide recipes with an unavailable item at ${store.name}. Items with no stock information are held back, never treated as in stock.`
              : 'Choose a store first.'}
            checked={prefs.onlyAvailable}
            onChange={(onlyAvailable) => onChange({ onlyAvailable })}
          />
        </div>

        <div className="sticky bottom-16 z-10 -mx-5 bg-gradient-to-t from-ivory from-70% to-ivory/0 px-5 pt-6 pb-4 md:bottom-0">
          <PrimaryButton type="submit" className="w-full">
            {matchCount === 0 ? 'See options' : `Show ${matchCount} recipe${matchCount === 1 ? '' : 's'}`}
          </PrimaryButton>
        </div>
      </form>
    </div>
  )
}
