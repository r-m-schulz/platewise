import { Beef, Leaf, WheatOff } from 'lucide-react'
import type { CSSProperties } from 'react'
import { PrimaryButton, Segmented, Stepper } from '../components/ui'
import { cx } from '../lib/cx'
import { formatEuro } from '../lib/format'
import { RULES } from '../lib/recommend'
import type { DietGoal, Preferences } from '../lib/types'

const GOALS: Array<{ id: DietGoal; title: string; detail: string; icon: typeof Beef }> = [
  { id: 'high-protein', title: 'High protein', detail: `At least ${RULES.highProteinMin} g protein per serving`, icon: Beef },
  { id: 'vegetarian', title: 'Vegetarian', detail: 'No meat or fish in any ingredient', icon: Leaf },
  { id: 'gluten-free', title: 'Gluten-free', detail: 'Only recipes with complete allergen data', icon: WheatOff },
]

const PRESETS = [2, 3, 5]

export function PreferencesScreen({
  prefs,
  onChange,
  matchCount,
  onSubmit,
}: {
  prefs: Preferences
  onChange: (patch: Partial<Preferences>) => void
  matchCount: number
  onSubmit: () => void
}) {
  const fill = ((prefs.maxBudget - RULES.budgetMin) / (RULES.budgetMax - RULES.budgetMin)) * 100

  return (
    <div className="mx-auto max-w-xl px-5 pt-6">
      <h1 className="font-display text-[30px] leading-[1.1] tracking-[-0.01em] text-forest">
        Good food that fits your goal and your budget.
      </h1>
      <p className="mt-3 max-w-[34ch] text-[15px] leading-relaxed text-muted">
        Set four preferences. We’ll rank recipes from our demo collection and turn your pick into a shopping list.
      </p>

      <form
        className="mt-7 space-y-8"
        onSubmit={(e) => {
          e.preventDefault()
          onSubmit()
        }}
      >
        <fieldset>
          <legend className="mb-3 font-display text-[20px] text-forest">Dietary goal</legend>
          <div className="grid gap-2.5" role="radiogroup" aria-label="Dietary goal">
            {GOALS.map((g) => {
              const active = prefs.goal === g.id
              const Icon = g.icon
              return (
                <button key={g.id} type="button" role="radio" aria-checked={active}
                  onClick={() => onChange({ goal: g.id })}
                  className={cx(
                    'flex items-center gap-4 rounded-2xl border p-4 text-left transition active:scale-[0.99]',
                    active ? 'border-forest bg-forest text-ivory shadow-float' : 'border-line bg-paper hover:border-sage',
                  )}>
                  <span className={cx('grid size-11 shrink-0 place-items-center rounded-full',
                    active ? 'bg-ivory/12 text-sage-100' : 'bg-sage-100 text-forest')}>
                    <Icon size={21} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[16px] font-semibold">{g.title}</span>
                    <span className={cx('block text-[13px]', active ? 'text-ivory/75' : 'text-muted')}>{g.detail}</span>
                  </span>
                  <span aria-hidden className={cx('grid size-6 shrink-0 place-items-center rounded-full border-2',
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

        <div className="sticky bottom-16 z-10 -mx-5 bg-gradient-to-t from-ivory from-70% to-ivory/0 px-5 pt-6 pb-4 md:bottom-0">
          <PrimaryButton type="submit" className="w-full">
            {matchCount === 0 ? 'See options' : `Show ${matchCount} recipe${matchCount === 1 ? '' : 's'}`}
          </PrimaryButton>
        </div>
      </form>
    </div>
  )
}
