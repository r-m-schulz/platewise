import { ChevronRight, Clock, Flame } from 'lucide-react'
import { formatCents } from '../lib/format'
import type { Evaluation } from '../lib/recommend'
import { RecipeImage } from './RecipeImage'
import { AvailabilityLine, LabelChip } from './ui'

export function RecipeCard({ ev, rank, onOpen }: { ev: Evaluation; rank: number; onOpen: () => void }) {
  const { recipe, cost } = ev
  const positives = ev.labels.filter((l) => l.tone === 'positive')
  const cautions = ev.labels.filter((l) => l.tone === 'caution')
  return (
    <button type="button" onClick={onOpen}
      className="group flex w-full flex-col overflow-hidden rounded-[22px] border border-line bg-paper text-left shadow-card transition hover:border-sage active:scale-[0.99]">
      <div className="relative aspect-[16/10] w-full overflow-hidden">
        <RecipeImage recipe={recipe} className="transition duration-500 group-hover:scale-[1.03]" />
        {rank === 1 && (
          <span className="absolute top-3 left-3 rounded-full bg-forest px-2.5 py-1 text-[12px] font-semibold text-ivory">
            Best match
          </span>
        )}
        <span className="tabular absolute right-3 bottom-3 rounded-full bg-paper/95 px-3 py-1.5 text-[14px] font-semibold text-forest shadow-card">
          {formatCents(cost.perServingCents)}
          {!cost.complete && '+'}
          <span className="font-normal text-muted"> / serving</span>
        </span>
      </div>
      <div className="flex flex-1 flex-col p-4 pt-3.5">
        <h3 className="font-display text-[19px] leading-snug text-ink">{recipe.title}</h3>
        <div className="tabular mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-muted">
          <span className="inline-flex items-center gap-1"><Clock size={14} /> {recipe.prepMinutes} min</span>
          {recipe.nutrition ? (
            <>
              <span><strong className="font-semibold text-ink">{recipe.nutrition.protein} g</strong> protein</span>
              <span className="inline-flex items-center gap-1"><Flame size={14} /> {recipe.nutrition.kcal} kcal</span>
            </>
          ) : (
            <span className="text-ochre">Nutrition not available</span>
          )}
        </div>
        {ev.availability && <AvailabilityLine a={ev.availability} className="mt-2" />}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {positives.map((l) => <LabelChip key={l.id} label={l} />)}
          {cautions.map((l) => <LabelChip key={l.id} label={l} />)}
        </div>
        <span className="mt-auto flex items-center justify-between pt-3 text-[13px] text-faint">
          <span>Match score {ev.score.total} / 100</span>
          <ChevronRight size={18} className="text-forest transition group-hover:translate-x-0.5" />
        </span>
      </div>
    </button>
  )
}
