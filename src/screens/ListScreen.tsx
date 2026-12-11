import { Check, Info, RotateCcw, ShieldAlert, ShoppingBasket } from 'lucide-react'
import { PrimaryButton, Switch } from '../components/ui'
import { cx } from '../lib/cx'
import { formatCents, formatQuantity } from '../lib/format'
import { AISLE_LABELS, AISLE_ORDER, type ShoppingItem, type ShoppingList, collectedProgress } from '../lib/shopping'

export function ListScreen({
  list,
  collected,
  includeStaples,
  onToggle,
  onClear,
  onIncludeStaples,
  onBrowse,
  onOpenRecipe,
}: {
  list: ShoppingList | null
  collected: Set<string>
  includeStaples: boolean
  onToggle: (id: string) => void
  onClear: () => void
  onIncludeStaples: (v: boolean) => void
  onBrowse: () => void
  onOpenRecipe: (id: string) => void
}) {
  if (!list) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center px-6 pt-16 text-center" data-testid="list-empty">
        <span className="grid size-20 place-items-center rounded-full bg-sage-100 text-forest">
          <ShoppingBasket size={34} strokeWidth={1.6} />
        </span>
        <h1 className="mt-5 font-display text-[26px] text-forest">No shopping list yet</h1>
        <p className="mt-2 max-w-[32ch] text-[15px] leading-relaxed text-muted">
          Open a recipe and choose “Create shopping list”. Quantities are scaled to your servings.
        </p>
        <PrimaryButton onClick={onBrowse} className="mt-6">Browse recipes</PrimaryButton>
      </div>
    )
  }

  const progress = collectedProgress(list, collected)
  const { totals } = list
  const shelf = includeStaples ? totals.shelfCentsAll : totals.shelfCentsExStaples
  const groups = AISLE_ORDER.map((aisle) => ({ aisle, items: list.items.filter((i) => i.aisle === aisle) })).filter(
    (g) => g.items.length,
  )
  const pct = (progress.done / progress.total) * 100

  return (
    <div className="mx-auto max-w-xl px-5 pt-6">
      <p className="text-[13px] font-semibold text-tangerine-700">Shopping list</p>
      <h1 className="mt-1 font-display text-[28px] leading-tight text-forest">
        <button type="button" onClick={() => onOpenRecipe(list.recipeId)} className="text-left hover:underline">
          {list.recipeTitle}
        </button>
      </h1>
      <p className="mt-1 text-[14px] text-muted">
        {list.servings} serving{list.servings === 1 ? '' : 's'}, {list.items.length} items
      </p>

      <div className="mt-5" aria-live="polite">
        <div className="tabular flex items-center justify-between text-[13px]">
          <span className="font-semibold text-ink" data-testid="list-progress">
            {progress.done} of {progress.total} collected
          </span>
          {progress.done > 0 && (
            <button type="button" onClick={onClear} className="inline-flex items-center gap-1 font-semibold text-forest">
              <RotateCcw size={14} /> Clear ticks
            </button>
          )}
        </div>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-sage-100">
          <div className="h-full rounded-full bg-forest transition-[width] duration-300" style={{ width: `${pct}%` }} />
        </div>
        {progress.complete && (
          <p className="mt-3 animate-fade rounded-xl bg-sage-100 px-3 py-2 text-[14px] font-semibold text-forest">
            Everything’s in the basket.
          </p>
        )}
      </div>

      <div className="mt-6 space-y-6">
        {groups.map(({ aisle, items }) => (
          <section key={aisle} aria-labelledby={`aisle-${aisle}`}>
            <div className="mb-2 flex items-center justify-between">
              <h2 id={`aisle-${aisle}`} className="font-display text-[17px] text-forest">{AISLE_LABELS[aisle]}</h2>
              {aisle === 'cupboard' && (
                <span className="text-[12px] text-muted">{includeStaples ? 'Counted in total' : 'Not counted in total'}</span>
              )}
            </div>
            {aisle === 'cupboard' && (
              <p className="-mt-1 mb-2 text-[13px] leading-snug text-muted">Most kitchens already have these. Tick them off if you do.</p>
            )}
            <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-paper">
              {items.map((item) => (
                <ItemRow key={item.ingredientId} item={item} checked={collected.has(item.ingredientId)}
                  muted={item.staple && !includeStaples} onToggle={() => onToggle(item.ingredientId)} />
              ))}
            </ul>
          </section>
        ))}
      </div>

      {/* Receipt-style totals */}
      <section aria-labelledby="totals-title" className="mt-8 drop-shadow-[0_10px_18px_rgb(31_61_44/0.12)]">
        <div className="rounded-t-2xl bg-paper px-5 pt-5 pb-3">
          <h2 id="totals-title" className="font-display text-[19px] text-forest">Estimated cost</h2>
          <dl className="tabular mt-3 space-y-3 text-[14px]">
            <div>
              <div className="flex items-baseline justify-between gap-4">
                <dt className="font-semibold text-ink">At the till</dt>
                <dd className="text-[24px] leading-none font-bold tracking-tight text-forest" data-testid="shelf-total">
                  {formatCents(shelf)}{totals.complete ? '' : '+'}
                </dd>
              </div>
              <p className="mt-1 text-[12.5px] leading-snug text-muted">
                Whole packs, {includeStaples ? 'including' : 'excluding'} cupboard staples.
              </p>
            </div>
            <div className="border-t border-dashed border-line-strong pt-3">
              <div className="flex items-baseline justify-between gap-4">
                <dt className="font-semibold text-ink">Recipe cost</dt>
                <dd className="text-[17px] font-semibold text-ink" data-testid="recipe-total">
                  {formatCents(totals.recipeCostCents)}{totals.complete ? '' : '+'}
                </dd>
              </div>
              <p className="mt-1 text-[12.5px] leading-snug text-muted">
                {list.servings} × {formatCents(totals.recipeCostPerServingCents)} per serving. Only the share of each pack the recipe
                uses. The rest stays in your cupboard.
              </p>
            </div>
          </dl>
          {!totals.complete && (
            <p className="mt-3 flex gap-2 rounded-xl bg-ochre-50 p-3 text-[13px] text-ochre ring-1 ring-ochre-200">
              <ShieldAlert size={15} className="mt-0.5 shrink-0" />
              No price for {totals.unpriced.join(', ')}. Totals marked + are incomplete.
            </p>
          )}
          <div className="mt-2 border-t border-line">
            <Switch checked={includeStaples} onChange={onIncludeStaples} label="Count cupboard staples"
              description="Add oil, spices and stock to the till total" />
          </div>
        </div>
        <div className="pw-receipt-edge" />
      </section>

      <p className="mt-5 flex gap-2 text-[12.5px] leading-relaxed text-muted">
        <Info size={14} className="mt-0.5 shrink-0" />
        Illustrative demo prices, not live retailer prices or stock. Actual prices and pack sizes will differ.
      </p>
    </div>
  )
}

function ItemRow({
  item,
  checked,
  muted,
  onToggle,
}: {
  item: ShoppingItem
  checked: boolean
  muted: boolean
  onToggle: () => void
}) {
  const packText = `${item.packsToBuy} × ${item.packLabel}`
  return (
    <li>
      <label className={cx('flex cursor-pointer items-center gap-3.5 px-4 py-3 transition', checked && 'bg-sage-50')}>
        <input type="checkbox" className="peer sr-only" checked={checked} onChange={onToggle}
          aria-label={`${item.name}, ${formatQuantity(item.needed, item.unit, item.pieceName)}`} />
        <span aria-hidden
          className={cx('grid size-7 shrink-0 place-items-center rounded-lg border-2 transition peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-tangerine',
            checked ? 'border-forest bg-forest text-ivory' : 'border-line-strong bg-paper')}>
          {checked && <Check size={16} strokeWidth={3} className="animate-pop" />}
        </span>
        <span className="min-w-0 flex-1">
          <span className={cx('block text-[15px] leading-snug transition', checked ? 'text-faint line-through decoration-forest/40' : 'text-ink')}>
            {item.name}
          </span>
          <span className="tabular block text-[12.5px] text-muted">
            Need {formatQuantity(item.needed, item.unit, item.pieceName)}
            <span className="text-faint">, buy {packText}</span>
          </span>
          {item.allergenInfoMissing && (
            <span className="mt-0.5 flex items-center gap-1 text-[12px] text-ochre"><ShieldAlert size={12} /> Allergen info missing</span>
          )}
        </span>
        <span className={cx('tabular shrink-0 text-right text-[14px] font-semibold', muted ? 'text-faint' : 'text-ink')}>
          {item.shelfCents === null ? <span className="text-[12px] font-medium text-ochre">No price</span> : formatCents(item.shelfCents)}
        </span>
      </label>
    </li>
  )
}
