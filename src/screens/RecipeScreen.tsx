import { ArrowLeft, ArrowRightLeft, Info, ListPlus, ShieldAlert, ShoppingBasket } from 'lucide-react'
import { RecipeImage } from '../components/RecipeImage'
import { AvailabilityLine, Confidence, LabelChip, Notice, PrimaryButton, SectionTitle, Stepper, StockChip } from '../components/ui'
import { packFor } from '../lib/availability'
import { cx } from '../lib/cx'
import { ALLERGEN_LABELS, formatCents, formatQuantity } from '../lib/format'
import { GOAL_LABELS, allergenSummary, evaluateRecipe, formatList, type Evaluation } from '../lib/recommend'
import type { Dataset, Preferences } from '../lib/types'

export function RecipeScreen({
  id,
  prefs,
  dataset,
  onServings,
  onBack,
  onCreateList,
  onSwitchStore,
  listRecipeId,
}: {
  id: string
  prefs: Preferences
  dataset: Dataset
  onServings: (n: number) => void
  onBack: () => void
  onCreateList: (recipeId: string, servings: number) => void
  onSwitchStore: (storeId: string) => void
  listRecipeId: string | null
}) {
  const recipe = dataset.recipes.find((r) => r.id === id)
  if (!recipe) {
    return (
      <div className="mx-auto max-w-xl px-5 pt-10 text-center">
        <h1 className="font-display text-2xl text-forest">Recipe not found</h1>
        <p className="mt-2 text-muted">This link doesn’t match a recipe in the demo dataset.</p>
        <PrimaryButton onClick={onBack} className="mt-6">Back to recipes</PrimaryButton>
      </div>
    )
  }

  const ev = evaluateRecipe(recipe, prefs, dataset)
  const allergens = allergenSummary(recipe, dataset)
  const n = recipe.nutrition
  const goalName = GOAL_LABELS[prefs.goal].toLowerCase()
  const servings = prefs.servings
  const store = prefs.storeId ? (dataset.stores[prefs.storeId] ?? null) : null
  const stockById = new Map(ev.availability?.items.map((i) => [i.ingredientId, i]) ?? [])
  const others = Object.values(dataset.stores)
    .filter((s) => s.id !== prefs.storeId)
    .map((s) => evaluateRecipe(recipe, { ...prefs, storeId: s.id }, dataset))

  const stats = [
    { label: 'Time', value: `${recipe.prepMinutes} min`, note: recipe.timeNote, conf: null },
    {
      label: 'Cost per serving',
      value: `${formatCents(ev.cost.perServingCents)}${ev.cost.complete ? '' : '+'}`,
      conf: ev.cost.complete ? ('estimated' as const) : ('partial' as const),
    },
    { label: 'Protein', value: n ? `${n.protein} g` : '—', conf: n ? ('estimated' as const) : ('missing' as const) },
    { label: 'Energy', value: n ? `${n.kcal} kcal` : '—', conf: n ? ('estimated' as const) : ('missing' as const) },
  ]

  return (
    <div className="mx-auto max-w-5xl md:grid md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:gap-10 md:px-5 md:pt-6">
      {/* Left: image + summary */}
      <div className="md:sticky md:top-20 md:self-start">
        <div className="relative aspect-[16/11] overflow-hidden md:rounded-[26px]">
          <RecipeImage recipe={recipe} />
          <button type="button" onClick={onBack} aria-label="Back"
            className="absolute top-4 left-4 grid size-11 place-items-center rounded-full bg-paper/95 text-forest shadow-card transition active:scale-95">
            <ArrowLeft size={20} />
          </button>
        </div>
        <div className="px-5 pt-5 md:px-0">
          <h1 className="font-display text-[29px] leading-[1.12] text-forest">{recipe.title}</h1>
          <p className="mt-2 text-[15px] leading-relaxed text-muted">{recipe.description}</p>

          <dl className="mt-5 grid grid-cols-4 divide-x divide-line rounded-2xl border border-line bg-paper py-3">
            {stats.map((s) => (
              <div key={s.label} className="px-2 text-center">
                <dt className="text-[11px] leading-tight text-muted">{s.label}</dt>
                <dd className="tabular mt-1.5 text-[16px] leading-none font-semibold tracking-tight text-ink">{s.value}</dd>
                <dd className="mt-1 leading-none">
                  {s.conf ? <Confidence state={s.conf} /> : <span className="text-[11px] text-faint">{s.note ?? 'Active'}</span>}
                </dd>
              </div>
            ))}
          </dl>
          {n && (
            <p className="tabular mt-2 text-center text-[12px] text-faint">
              Per serving: {n.carbs} g carbohydrate, {n.fat} g fat. Rough estimates, not lab-tested.
            </p>
          )}
        </div>
      </div>

      {/* Right: fit, ingredients, allergens, method */}
      <div className="space-y-8 px-5 pt-7 md:px-0 md:pt-0">
        <FitPanel ev={ev} goalName={goalName} budget={prefs.maxBudget} maxPrep={prefs.maxPrep} />

        {ev.availability && (
          <StorePanel ev={ev} others={others} onSwitchStore={onSwitchStore} />
        )}

        {ev.warnings.length > 0 && (
          <Notice title="Unverified information in this recipe">
            <ul className="list-disc space-y-1 pl-4">
              {ev.warnings.map((w) => <li key={w.id}>{w.message}</li>)}
            </ul>
          </Notice>
        )}

        <section aria-labelledby="ingredients-title">
          <SectionTitle aside={<Stepper label="Servings" value={servings} onChange={onServings} />}>
            <span id="ingredients-title">Ingredients</span>
          </SectionTitle>
          <p className="-mt-1 mb-3 text-[13px] text-muted">
            For {servings} serving{servings === 1 ? '' : 's'}. Estimated recipe cost{' '}
            <strong className="tabular font-semibold text-ink">
              {formatCents(ev.cost.perServingCents * servings)}{ev.cost.complete ? '' : '+'}
            </strong>.
          </p>
          <ul className="divide-y divide-line rounded-2xl border border-line bg-paper">
            {recipe.ingredients.map((ri) => {
              const ing = dataset.ingredients[ri.ingredientId]
              const stock = stockById.get(ri.ingredientId)
              const priced = packFor(ing, store)
              return (
                <li key={ri.ingredientId} className="flex items-start justify-between gap-4 px-4 py-3" data-testid={`ingredient-${ri.ingredientId}`}>
                  <span className="min-w-0">
                    <span className="text-[15px] text-ink">{ing.name}</span>
                    {ri.note && <span className="text-[13px] text-muted">, {ri.note}</span>}
                    {stock && (
                      <span className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
                        <StockChip status={stock.status} compact />
                        <span className="text-[12px] text-muted">{stock.status === 'available' && stock.product?.name ? stock.product.name : stock.reason}</span>
                      </span>
                    )}
                    {ing.allergens === null && (
                      <span className="mt-0.5 flex items-center gap-1 text-[12px] text-ochre">
                        <ShieldAlert size={12} /> Allergen info missing
                      </span>
                    )}
                    {priced.pack.price === null && <span className="mt-0.5 block text-[12px] text-ochre">No price in demo data</span>}
                  </span>
                  <span className="tabular shrink-0 text-[15px] font-semibold text-forest">
                    {formatQuantity(ri.perServing * servings, ing.unit, ing.pieceName)}
                  </span>
                </li>
              )
            })}
          </ul>
        </section>

        <section aria-labelledby="allergens-title">
          <SectionTitle><span id="allergens-title">Allergens</span></SectionTitle>
          <div className="space-y-3 rounded-2xl border border-line bg-paper p-4 text-[14px]">
            <AllergenRow title="Contains" items={allergens.contains.map((a) => ALLERGEN_LABELS[a])} empty="None listed in the demo data" />
            <AllergenRow title="May contain" items={allergens.mayContain.map((a) => ALLERGEN_LABELS[a])} empty="None listed" />
            {allergens.missingFor.length > 0 && (
              <div className="rounded-xl bg-ochre-50 p-3 text-ochre ring-1 ring-ochre-200">
                <p className="font-semibold">Information missing for {allergens.missingFor.join(', ')}</p>
                <p className="mt-0.5 text-[13px] text-ink/75">
                  These may contain allergens that aren’t listed above. Missing information is not the same as “allergen-free”.
                </p>
              </div>
            )}
            <p className="flex gap-2 border-t border-line pt-3 text-[12.5px] leading-relaxed text-muted">
              <Info size={14} className="mt-0.5 shrink-0" />
              Demonstration data only. Always check product labels. This prototype cannot tell you whether a recipe is
              suitable for coeliac disease or a food allergy.
            </p>
          </div>
        </section>

        <section aria-labelledby="method-title">
          <SectionTitle><span id="method-title">Method</span></SectionTitle>
          <ol className="space-y-4">
            {recipe.steps.map((s, i) => (
              <li key={i} className="flex gap-4">
                <span className="tabular grid size-8 shrink-0 place-items-center rounded-full bg-sage-100 text-[14px] font-bold text-forest">
                  {i + 1}
                </span>
                <p className="pt-1 text-[15px] leading-relaxed text-ink/90">{s}</p>
              </li>
            ))}
          </ol>
        </section>

        <div className="sticky bottom-16 z-10 -mx-5 bg-gradient-to-t from-ivory from-70% to-ivory/0 px-5 pt-6 pb-4 md:bottom-0 md:mx-0 md:px-0">
          <PrimaryButton className="w-full" onClick={() => onCreateList(recipe.id, servings)}>
            <ListPlus size={19} />
            {listRecipeId === recipe.id ? 'Update shopping list' : 'Create shopping list'} for {servings}
          </PrimaryButton>
        </div>
      </div>
    </div>
  )
}

function AllergenRow({ title, items, empty }: { title: string; items: string[]; empty: string }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <span className="text-muted">{title}</span>
      {items.length ? (
        <span className="flex flex-wrap justify-end gap-1.5">
          {items.map((a) => (
            <span key={a} className="rounded-full bg-tangerine-50 px-2.5 py-0.5 text-[13px] font-semibold text-tangerine-700">{a}</span>
          ))}
        </span>
      ) : (
        <span className="text-right text-faint">{empty}</span>
      )}
    </div>
  )
}

function FitPanel({
  ev,
  goalName,
  budget,
  maxPrep,
}: {
  ev: ReturnType<typeof evaluateRecipe>
  goalName: string
  budget: number
  maxPrep: number | null
}) {
  if (ev.status === 'held-back') {
    const title = ev.goal.status === 'unknown'
      ? `Unverified: not recommended as ${goalName}`
      : 'Held back: stock not confirmed at your store'
    return (
      <Notice title={title} icon={<ShieldAlert size={18} />}>
        {ev.heldBackReasons.map((r) => <p key={r}>{r}</p>)}
        <p className="mt-1">It stays out of your matches until the missing information is available.</p>
      </Notice>
    )
  }
  if (ev.status === 'excluded') {
    const reasons: string[] = []
    if (ev.excludedBy.includes('goal') || ev.goal.status === 'unknown') reasons.push(ev.goal.reason)
    if (ev.excludedBy.includes('budget')) {
      reasons.push(`Costs about ${formatCents(ev.cost.perServingCents)} per serving, above your ${formatCents(Math.round(budget * 100))} budget.`)
    }
    if (ev.excludedBy.includes('time')) reasons.push(`Takes ${ev.recipe.prepMinutes} min, longer than your ${maxPrep} min limit.`)
    if (ev.excludedBy.includes('store') && ev.availability) {
      const names = ev.availability.items.filter((i) => i.status === 'unavailable').map((i) => i.ingredientName.toLowerCase())
      reasons.push(`Not fully in stock at ${ev.availability.storeName}: ${formatList(names)} unavailable.`)
    }
    return (
      <Notice tone="info" title="Outside your current preferences" icon={<Info size={18} />}>
        <ul className="list-disc space-y-1 pl-4">{reasons.map((r) => <li key={r}>{r}</li>)}</ul>
      </Notice>
    )
  }
  const positives = ev.labels.filter((l) => l.tone === 'positive')
  return (
    <section aria-labelledby="fit-title" className="rounded-2xl border border-line bg-paper p-4">
      <h2 id="fit-title" className="font-display text-[19px] text-forest">Why it’s recommended</h2>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {positives.map((l) => <LabelChip key={l.id} label={l} />)}
      </div>
      <p className="mt-3 text-[13px] text-muted">{ev.goal.reason}</p>
      <details className="group mt-3 border-t border-line pt-3">
        <summary className="flex cursor-pointer list-none items-center justify-between text-[14px] font-semibold text-forest">
          How the score of {ev.score.total} was calculated
          <span className="text-faint transition group-open:rotate-45" aria-hidden>+</span>
        </summary>
        <ul className="mt-3 space-y-3">
          {ev.score.parts.map((p) => (
            <li key={p.id}>
              <div className="tabular flex justify-between text-[13px]">
                <span className="font-semibold text-ink">{p.label}</span>
                <span className="text-muted">{p.points} / {p.max}</span>
              </div>
              <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-sage-100">
                <div className={cx('h-full rounded-full', (p.id === 'data' || p.id === 'store') && p.points < p.max ? 'bg-ochre' : 'bg-forest')}
                  style={{ width: `${(p.points / p.max) * 100}%` }} />
              </div>
              <p className="mt-1 text-[12px] text-faint">{p.explanation}</p>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-[12px] leading-relaxed text-faint">
          Fixed, documented rules. No AI model is used to rank recipes in this version.
        </p>
      </details>
    </section>
  )
}

function StorePanel({
  ev,
  others,
  onSwitchStore,
}: {
  ev: Evaluation
  others: Evaluation[]
  onSwitchStore: (storeId: string) => void
}) {
  const a = ev.availability!
  const unavailable = a.items.filter((i) => i.status === 'unavailable')
  const unknown = a.items.filter((i) => i.status === 'unknown')
  return (
    <section aria-labelledby="store-title" className="rounded-2xl border border-line bg-paper p-4" data-testid="store-panel">
      <div className="flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-sage-100 text-forest">
          <ShoppingBasket size={19} />
        </span>
        <div className="min-w-0">
          <h2 id="store-title" className="font-display text-[19px] leading-tight text-forest">At {a.storeName}</h2>
          <AvailabilityLine a={a} className="mt-1" />
        </div>
      </div>
      <dl className="tabular mt-3 grid grid-cols-3 gap-2 text-center">
        <div className="rounded-xl bg-sage-50 py-2"><dt className="text-[11px] text-muted">In stock</dt><dd className="text-[17px] font-semibold text-forest">{a.available}</dd></div>
        <div className="rounded-xl bg-ochre-50 py-2"><dt className="text-[11px] text-muted">Check in store</dt><dd className="text-[17px] font-semibold text-ochre">{a.unknown}</dd></div>
        <div className="rounded-xl bg-berry-50 py-2"><dt className="text-[11px] text-muted">Unavailable</dt><dd className="text-[17px] font-semibold text-berry">{a.unavailable}</dd></div>
      </dl>
      {(unavailable.length > 0 || unknown.length > 0) && (
        <ul className="mt-3 space-y-1 text-[13px] leading-snug">
          {unavailable.map((i) => <li key={i.ingredientId} className="text-berry"><strong>{i.ingredientName}:</strong> {i.reason}</li>)}
          {unknown.map((i) => <li key={i.ingredientId} className="text-ochre"><strong>{i.ingredientName}:</strong> {i.reason}</li>)}
        </ul>
      )}
      {others.map((o) => o.availability && (
        <div key={o.availability.storeId} className="mt-3 flex items-center justify-between gap-3 border-t border-line pt-3">
          <div className="min-w-0 text-[13px]">
            <p className="font-semibold text-ink">{o.availability.storeName}</p>
            <p className="tabular text-muted">
              {o.availability.available} of {o.availability.total} in stock · {formatCents(o.cost.perServingCents)}{o.cost.complete ? '' : '+'} / serving
            </p>
          </div>
          <button type="button" onClick={() => onSwitchStore(o.availability!.storeId)}
            className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full border border-line-strong px-3.5 text-[13px] font-semibold text-forest transition hover:border-forest">
            <ArrowRightLeft size={14} /> Switch
          </button>
        </div>
      ))}
      <p className="mt-3 text-[12px] text-faint">Simulated stock and prices for a fictional store. Check in store.</p>
    </section>
  )
}
