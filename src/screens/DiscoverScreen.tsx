import { ChevronRight, CircleHelp, ShieldAlert, ShoppingBasket, SlidersHorizontal } from 'lucide-react'
import { RecipeCard } from '../components/RecipeCard'
import { RecipeImage } from '../components/RecipeImage'
import { PrimaryButton, SecondaryButton } from '../components/ui'
import { formatEuro } from '../lib/format'
import { GOAL_LABELS, type RecommendationResult } from '../lib/recommend'
import type { Preferences } from '../lib/types'

export function DiscoverScreen({
  prefs,
  result,
  showHeldBack,
  onOpen,
  onEdit,
  onApply,
  onReset,
  onOpenData,
  onChangeStore,
}: {
  prefs: Preferences
  result: RecommendationResult
  showHeldBack: boolean
  onOpen: (id: string) => void
  onEdit: () => void
  onApply: (patch: Partial<Preferences>) => void
  onReset: () => void
  onOpenData: () => void
  onChangeStore: () => void
}) {
  const { matches, heldBack, suggestions } = result
  const storeName = matches[0]?.availability?.storeName ?? heldBack[0]?.availability?.storeName ??
    result.excluded[0]?.availability?.storeName ?? null
  const summary = [
    prefs.goal === 'any' ? 'Any diet' : GOAL_LABELS[prefs.goal],
    `Up to ${formatEuro(prefs.maxBudget)}`,
    `${prefs.servings} serving${prefs.servings === 1 ? '' : 's'}`,
    prefs.maxPrep ? `${prefs.maxPrep} min or less` : 'Any time',
    ...(prefs.onlyAvailable ? ['Fully in stock only'] : []),
  ]

  return (
    <div className="mx-auto max-w-5xl px-5 pt-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-[30px] leading-tight text-forest">
            {matches.length === 0
              ? 'No recipes fit yet'
              : `${matches.length} recipe${matches.length === 1 ? '' : 's'} for you`}
          </h1>
          <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Your preferences">
            <li>
              <button type="button" onClick={onChangeStore} data-testid="discover-store"
                className="inline-flex items-center gap-1.5 rounded-full bg-forest px-3 py-1 text-[13px] font-semibold text-ivory">
                <ShoppingBasket size={14} /> {storeName ?? 'No store'}
              </button>
            </li>
            {summary.map((s) => (
              <li key={s} className="rounded-full border border-line bg-paper px-3 py-1 text-[13px] font-medium text-ink/85">{s}</li>
            ))}
          </ul>
        </div>
        <SecondaryButton onClick={onEdit} className="shrink-0">
          <SlidersHorizontal size={16} /> Edit
        </SecondaryButton>
      </div>

      {matches.length > 0 && (
        <p className="mt-4 flex items-start gap-2 text-[13px] leading-snug text-muted">
          <CircleHelp size={15} className="mt-0.5 shrink-0" />
          <span>
            Ranked by fixed rules: goal fit, budget, time, stock at your store (simulated) and data completeness.{' '}
            <button type="button" onClick={onOpenData} className="font-semibold text-forest underline underline-offset-2">
              How ranking works
            </button>
          </span>
        </p>
      )}

      {matches.length === 0 ? (
        <NoMatches suggestions={suggestions} onApply={onApply} onReset={onReset} />
      ) : (
        <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {matches.map((ev, i) => (
            <li key={ev.recipe.id} className="animate-rise" style={{ animationDelay: `${Math.min(i, 6) * 50}ms` }}>
              <RecipeCard ev={ev} rank={i + 1} onOpen={() => onOpen(ev.recipe.id)} />
            </li>
          ))}
        </ul>
      )}

      {showHeldBack && heldBack.length > 0 && (
        <section className="mt-10" aria-labelledby="held-back-title">
          <div className="rounded-[22px] border border-ochre-200 bg-ochre-50/60 p-4 sm:p-5">
            <div className="flex gap-3">
              <ShieldAlert size={20} className="mt-0.5 shrink-0 text-ochre" />
              <div>
                <h2 id="held-back-title" className="font-display text-[19px] text-ochre">
                  Held back: information incomplete
                </h2>
                <p className="mt-1 text-[13px] leading-relaxed text-ink/75">
                  These fit your budget and time, but something needed to confirm them is missing: a dietary fact
                  or a stock record at your store. Missing information is never treated as a match.
                </p>
              </div>
            </div>
            <ul className="mt-4 grid gap-2 sm:grid-cols-2">
              {heldBack.map((ev) => (
                <li key={ev.recipe.id}>
                  <button type="button" onClick={() => onOpen(ev.recipe.id)}
                    className="flex w-full items-center gap-3 rounded-2xl bg-paper p-2.5 text-left ring-1 ring-ochre-200 transition hover:ring-ochre active:scale-[0.99]">
                    <span className="size-16 shrink-0 overflow-hidden rounded-xl grayscale-[35%]">
                      <RecipeImage recipe={ev.recipe} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[15px] font-semibold text-ink">{ev.recipe.title}</span>
                      <span className="mt-0.5 line-clamp-2 block text-[12.5px] leading-snug text-ochre">{ev.heldBackReasons.join(' ')}</span>
                    </span>
                    <ChevronRight size={18} className="shrink-0 text-ochre" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </div>
  )
}

function NoMatches({
  suggestions,
  onApply,
  onReset,
}: {
  suggestions: RecommendationResult['suggestions']
  onApply: (patch: Partial<Preferences>) => void
  onReset: () => void
}) {
  return (
    <section className="mt-6 rounded-[22px] border border-line bg-paper p-6 text-center shadow-card sm:p-8">
      <EmptyPlate />
      <h2 className="mt-4 font-display text-[22px] text-forest">Nothing matches every setting</h2>
      <p className="mx-auto mt-2 max-w-[38ch] text-[14px] leading-relaxed text-muted">
        Try one of these changes. Each shows how many recipes it would bring back.
      </p>
      {suggestions.length > 0 ? (
        <ul className="mx-auto mt-5 grid max-w-sm gap-2 text-left">
          {suggestions.map((s) => (
            <li key={s.id}>
              <button type="button" onClick={() => onApply(s.patch)}
                className="flex w-full items-center justify-between gap-3 rounded-2xl border border-line bg-ivory px-4 py-3 text-left transition hover:border-forest active:scale-[0.99]">
                <span>
                  <span className="block text-[15px] font-semibold text-forest">{s.label}</span>
                  <span className="block text-[13px] text-muted">{s.detail}</span>
                </span>
                <ChevronRight size={18} className="text-forest" />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <PrimaryButton onClick={onReset} className="mt-5">Reset preferences</PrimaryButton>
      )}
    </section>
  )
}

function EmptyPlate() {
  return (
    <svg width="96" height="96" viewBox="0 0 96 96" aria-hidden="true" className="mx-auto">
      <circle cx="48" cy="50" r="40" fill="#e5ecdc" />
      <circle cx="48" cy="48" r="38" fill="#fffdf8" stroke="#e8e2d4" strokeWidth="2" />
      <circle cx="48" cy="48" r="27" fill="none" stroke="#e8e2d4" strokeWidth="2" strokeDasharray="4 5" />
      <path d="M41 52c0-6 4-10 11-10-.3 6.6-4.4 10.6-10.6 10.6" fill="#a7bd9b" />
    </svg>
  )
}
