import { ArrowLeft, ArrowRight, FlaskConical, Info, RotateCcw, ShieldAlert, ShoppingBasket } from 'lucide-react'
import { DEMO_DATASET } from '../data'
import { Notice, SecondaryButton, SectionTitle, Switch } from '../components/ui'
import { GOAL_LABELS, RULES, WEIGHTS, recommend } from '../lib/recommend'
import { GAP_SCENARIOS } from '../lib/scenarios'
import type { Dataset, Preferences } from '../lib/types'

export function DataScreen({
  dataset,
  prefs,
  gaps,
  onGaps,
  showHeldBack,
  onShowHeldBack,
  canSave,
  onClearSaved,
  onBack,
}: {
  dataset: Dataset
  prefs: Preferences
  gaps: string[]
  onGaps: (ids: string[]) => void
  showHeldBack: boolean
  onShowHeldBack: (v: boolean) => void
  canSave: boolean
  onClearSaved: () => void
  onBack: () => void
}) {
  const stores = Object.values(dataset.stores)
  const ingredientList = Object.values(dataset.ingredients)
  const baseline = recommend(prefs, DEMO_DATASET, false)
  const current = recommend(prefs, dataset, false)

  // Only genuinely missing fields count as gaps (a "may contain" statement is data, not a gap).
  const knownGaps = [
    ...dataset.recipes.filter((r) => r.nutrition === null).map((r) => ({ name: r.title, note: r.dataNote ?? 'Nutrition missing.' })),
    ...ingredientList
      .filter((i) => i.allergens === null || i.vegetarian === null || i.pack.price === null)
      .map((i) => ({ name: i.name, note: i.dataNote ?? 'Information missing.' })),
  ]

  return (
    <div className="mx-auto max-w-2xl px-5 pt-6">
      <button type="button" onClick={onBack} className="-ml-1 inline-flex min-h-10 items-center gap-1.5 text-[14px] font-semibold text-forest">
        <ArrowLeft size={17} /> Settings
      </button>
      <h1 className="mt-1 font-display text-[30px] leading-tight text-forest">Demo Data & Testing</h1>
      <p className="mt-2 text-[15px] leading-relaxed text-muted">
        Personalised suggestions are only as good as the product data behind them. Here you can see what this prototype
        knows, what it doesn’t, and how it reacts when information is missing.
      </p>

      <section className="mt-6 rounded-[22px] bg-forest p-5 text-ivory">
        <p className="text-[13px] font-semibold text-sage">{dataset.label}</p>
        <div className="tabular mt-3 grid grid-cols-3 gap-3">
          {[
            [dataset.recipes.length, 'recipes'],
            [ingredientList.length, 'ingredients'],
            [knownGaps.length, 'known gaps'],
          ].map(([n, l]) => (
            <div key={l}>
              <p className="text-[28px] leading-none font-bold tracking-tight">{n}</p>
              <p className="mt-1 text-[13px] text-ivory/70">{l}</p>
            </div>
          ))}
        </div>
        <ul className="mt-5 space-y-2 border-t border-ivory/15 pt-4 text-[14px] leading-snug text-ivory/90">
          <li>Prices are illustrative figures set for this demo. They are not live prices from any retailer.</li>
          <li>Nutrition values are rough per-serving estimates, not lab-tested.</li>
          <li>Both stores, their locations, products, prices and stock are fictional and simulated. No retailer data, GPS or live stock is used.</li>
          <li>Some records are deliberately incomplete to test how the app copes.</li>
        </ul>
      </section>

      <section className="mt-9">
        <SectionTitle>How recommendations work</SectionTitle>
        <p className="text-[14px] leading-relaxed text-muted">
          Version 1 uses fixed, documented rules. No AI model runs when you use the app.
        </p>
        <ol className="mt-4 space-y-3 text-[14px] leading-relaxed">
          {[
            ['Filter by goal', `High protein means at least ${RULES.highProteinMin} g per serving. Vegetarian means every ingredient is marked vegetarian. Gluten-free means no gluten or “may contain gluten” in any ingredient, with allergen data present for all of them.`],
            ['Filter by budget and time', 'The estimated recipe cost per serving must be within your budget, and the time within your limit.'],
            ['Price at your store', 'Costs use the selected store’s demo product and pack price. If the store has no price, the reference estimate is used instead.'],
            ['Hold back uncertain recipes', 'If the data needed to check your goal is missing, the recipe is held back rather than shown as a match. With “only fully in stock” on, a recipe with an unavailable item is excluded, and one with an item of unknown stock is held back.'],
            ['Rank what remains', `Score out of 100: goal fit (${WEIGHTS.goal}), budget fit (${WEIGHTS.budget}), time fit (${WEIGHTS.time}), share of ingredients confirmed in stock at your store (${WEIGHTS.store}), data completeness (${WEIGHTS.data}). Unknown stock earns no points.`],
          ].map(([t, d], i) => (
            <li key={t} className="flex gap-3">
              <span className="tabular grid size-7 shrink-0 place-items-center rounded-full bg-sage-100 text-[13px] font-bold text-forest">{i + 1}</span>
              <p><strong className="font-semibold text-ink">{t}.</strong> <span className="text-ink/80">{d}</span></p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-9" aria-labelledby="sim-title">
        <SectionTitle>
          <span id="sim-title" className="inline-flex items-center gap-2"><FlaskConical size={19} /> Simulate a data gap</span>
        </SectionTitle>
        <p className="text-[14px] leading-relaxed text-muted">
          Remove a piece of information and watch the recommendations change. Simulations are never saved; reload to reset.
        </p>
        <div className="mt-3 divide-y divide-line rounded-2xl border border-line bg-paper px-4">
          {GAP_SCENARIOS.map((s) => (
            <Switch key={s.id} label={s.title} description={s.detail} checked={gaps.includes(s.id)}
              onChange={(on) => onGaps(on ? [...gaps, s.id] : gaps.filter((g) => g !== s.id))} />
          ))}
        </div>
        <div className="tabular mt-3 rounded-2xl bg-sage-50 p-4 text-[14px] ring-1 ring-sage-200" aria-live="polite">
          <p className="font-semibold text-forest">
            Effect on your current search ({prefs.goal === 'any' ? 'any diet' : GOAL_LABELS[prefs.goal].toLowerCase()}, up to €{prefs.maxBudget.toFixed(2)})
          </p>
          <dl className="mt-2 grid grid-cols-2 gap-2">
            <Impact label="Matches" before={baseline.matches.length} after={current.matches.length} />
            <Impact label="Held back" before={baseline.heldBack.length} after={current.heldBack.length} />
          </dl>
        </div>
        <div className="mt-3 rounded-2xl border border-line bg-paper px-4">
          <Switch checked={showHeldBack} onChange={onShowHeldBack} label="Show held-back recipes"
            description="List recipes that were held back because of missing information, with the reason" />
        </div>
      </section>

      <section className="mt-9" aria-labelledby="stores-title">
        <SectionTitle><span id="stores-title" className="inline-flex items-center gap-2"><ShoppingBasket size={19} /> Demo stores</span></SectionTitle>
        <ul className="space-y-2">
          {stores.map((st) => {
            const ps = Object.values(st.products)
            const count = (f: (status: string) => boolean) => ps.filter((p) => f(p.status)).length
            const noRecord = ingredientList.length - ps.length
            return (
              <li key={st.id} className="rounded-2xl border border-line bg-paper p-3.5 text-[14px] leading-snug">
                <p><strong className="font-semibold text-ink">{st.name}</strong> <span className="text-muted">· {st.format}</span></p>
                <p className="tabular mt-1 text-ink/75">
                  {count((x) => x === 'in-stock')} in stock · {count((x) => x === 'out-of-stock')} out of stock ·{' '}
                  {count((x) => x === 'not-stocked')} not sold · {count((x) => x === 'unknown') + noRecord} with no stock information
                </p>
              </li>
            )
          })}
        </ul>
        <p className="mt-2 text-[13px] text-muted">
          Only an explicit “in stock” record counts as available. A listed product without a status, or no record at all,
          is shown as “check in store”.
        </p>
      </section>

      <section className="mt-9">
        <SectionTitle>Known gaps in the dataset</SectionTitle>
        <ul className="space-y-2">
          {knownGaps.map((g) => (
            <li key={g.name} className="flex gap-3 rounded-2xl border border-line bg-paper p-3.5">
              <ShieldAlert size={17} className="mt-0.5 shrink-0 text-ochre" />
              <p className="text-[14px] leading-snug">
                <strong className="font-semibold text-ink">{g.name}.</strong> <span className="text-ink/75">{g.note}</span>
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-9" aria-labelledby="saved-title">
        <SectionTitle><span id="saved-title">Saved on this device</span></SectionTitle>
        <p className="text-[14px] leading-relaxed text-muted">
          {canSave
            ? 'Your preferences, store, shopping list and ticks are kept in this browser so they survive a reload. Nothing is sent anywhere and there is no account.'
            : 'This browser is blocking local storage, so settings last only until you close the page.'}
        </p>
        {canSave && (
          <SecondaryButton onClick={onClearSaved} className="mt-3">
            <RotateCcw size={15} /> Clear saved settings
          </SecondaryButton>
        )}
      </section>

      <div className="mt-9">
        <Notice tone="info" title="Not medical or dietary advice" icon={<Info size={18} />}>
          Platewise is an exploratory university prototype. It cannot confirm that a recipe is suitable for coeliac disease,
          a food allergy or any medical condition. Always read product labels and seek professional advice where needed.
        </Notice>
      </div>
    </div>
  )
}

function Impact({ label, before, after }: { label: string; before: number; after: number }) {
  const changed = before !== after
  return (
    <div className="rounded-xl bg-paper p-3">
      <dt className="text-[12px] text-muted">{label}</dt>
      <dd className="mt-1 flex items-center gap-2 text-[20px] leading-none font-bold text-ink">
        {changed ? (
          <>
            <span className="text-faint line-through decoration-1">{before}</span>
            <ArrowRight size={15} className="text-tangerine" />
            <span>{after}</span>
          </>
        ) : (
          <span>{after}</span>
        )}
      </dd>
    </div>
  )
}
