import { AlertTriangle, Check, HelpCircle, Minus, Plus, Store, X } from 'lucide-react'
import type { ReactNode } from 'react'
import { AVAILABILITY_LABELS, availabilitySummary, type Availability, type RecipeAvailability } from '../lib/availability'
import { cx } from '../lib/cx'
import type { MatchLabel } from '../lib/recommend'

export function LabelChip({ label }: { label: MatchLabel }) {
  const caution = label.tone === 'caution'
  return (
    <span
      className={cx(
        'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[12px] leading-none font-medium',
        caution ? 'bg-ochre-50 text-ochre ring-1 ring-ochre-200' : 'bg-sage-100 text-forest',
      )}
    >
      {caution ? <AlertTriangle size={12} strokeWidth={2.4} /> : <Check size={12} strokeWidth={2.8} />}
      {label.text}
    </span>
  )
}

export function Stepper({
  value,
  min = 1,
  max = 6,
  onChange,
  label,
}: {
  value: number
  min?: number
  max?: number
  onChange: (n: number) => void
  label: string
}) {
  const btn =
    'grid size-11 place-items-center rounded-full border border-line-strong bg-paper text-forest transition active:scale-95 disabled:opacity-35 disabled:active:scale-100'
  return (
    <div className="inline-flex items-center gap-3" role="group" aria-label={label}>
      <button type="button" className={btn} onClick={() => onChange(value - 1)} disabled={value <= min}
        aria-label={`Decrease ${label.toLowerCase()}`}>
        <Minus size={18} />
      </button>
      <output className="tabular w-8 text-center text-[22px] font-semibold text-forest" aria-live="polite">
        {value}
      </output>
      <button type="button" className={btn} onClick={() => onChange(value + 1)} disabled={value >= max}
        aria-label={`Increase ${label.toLowerCase()}`}>
        <Plus size={18} />
      </button>
    </div>
  )
}

export function Segmented<T extends string | number | null>({
  options,
  value,
  onChange,
  label,
}: {
  options: Array<{ value: T; label: string }>
  value: T
  onChange: (v: T) => void
  label: string
}) {
  return (
    <div role="radiogroup" aria-label={label} className="grid grid-flow-col auto-cols-fr gap-1 rounded-2xl bg-sage-100 p-1">
      {options.map((o) => {
        const active = o.value === value
        return (
          <button
            key={String(o.value)}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(o.value)}
            className={cx(
              'min-h-11 rounded-xl px-2 text-[14px] font-semibold transition',
              active ? 'bg-paper text-forest shadow-card' : 'text-muted hover:text-forest',
            )}
          >
            {o.label}
          </button>
        )
      })}
    </div>
  )
}

/** Small tag stating how reliable a figure is. */
export function Confidence({ state }: { state: 'estimated' | 'missing' | 'partial' }) {
  const map = {
    estimated: { text: 'Estimate', cls: 'text-faint' },
    partial: { text: 'Partial', cls: 'text-ochre' },
    missing: { text: 'Missing', cls: 'text-ochre' },
  }[state]
  return <span className={cx('text-[11px] font-medium', map.cls)}>{map.text}</span>
}

export function Notice({
  tone = 'caution',
  title,
  children,
  icon,
}: {
  tone?: 'caution' | 'info'
  title: string
  children?: ReactNode
  icon?: ReactNode
}) {
  return (
    <div
      role={tone === 'caution' ? 'note' : undefined}
      className={cx(
        'flex gap-3 rounded-2xl p-4',
        tone === 'caution' ? 'bg-ochre-50 text-ochre ring-1 ring-ochre-200' : 'bg-sage-50 text-forest ring-1 ring-sage-200',
      )}
    >
      <span className="mt-0.5 shrink-0">{icon ?? <AlertTriangle size={18} />}</span>
      <div className="min-w-0 text-[14px] leading-relaxed">
        <p className="font-semibold">{title}</p>
        {children && <div className="mt-1 text-ink/80">{children}</div>}
      </div>
    </div>
  )
}

export function SectionTitle({ children, aside }: { children: ReactNode; aside?: ReactNode }) {
  return (
    <div className="mb-3 flex items-end justify-between gap-3">
      <h2 className="font-display text-[20px] leading-tight text-forest">{children}</h2>
      {aside}
    </div>
  )
}

export function PrimaryButton({
  children,
  onClick,
  className,
  type = 'button',
  disabled = false,
}: {
  children: ReactNode
  onClick?: () => void
  className?: string
  type?: 'button' | 'submit'
  disabled?: boolean
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={cx(
        'inline-flex min-h-13 items-center justify-center gap-2 rounded-full bg-forest px-6 text-[16px] font-semibold text-ivory shadow-float transition hover:bg-forest-600 active:scale-[0.98] disabled:opacity-40 disabled:active:scale-100',
        className,
      )}
    >
      {children}
    </button>
  )
}

export function SecondaryButton({
  children,
  onClick,
  className,
}: {
  children: ReactNode
  onClick?: () => void
  className?: string
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cx(
        'inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-line-strong bg-paper px-4 text-[14px] font-semibold text-forest transition hover:border-forest active:scale-[0.98]',
        className,
      )}
    >
      {children}
    </button>
  )
}

export function Switch({
  checked,
  onChange,
  label,
  description,
}: {
  checked: boolean
  onChange: (v: boolean) => void
  label: string
  description?: string
}) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-4 py-3">
      <span className="min-w-0">
        <span className="block text-[15px] font-semibold text-ink">{label}</span>
        {description && <span className="mt-0.5 block text-[13px] leading-snug text-muted">{description}</span>}
      </span>
      <span className="relative mt-0.5 shrink-0">
        <input type="checkbox" role="switch" className="peer sr-only" checked={checked}
          onChange={(e) => onChange(e.target.checked)} />
        <span className="block h-7 w-12 rounded-full bg-line-strong transition peer-checked:bg-forest peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-tangerine" />
        <span className="absolute top-1 left-1 size-5 rounded-full bg-paper shadow transition peer-checked:translate-x-5" />
      </span>
    </label>
  )
}

/**
 * Availability at the selected (simulated) store. Three visually distinct states:
 * in stock (sage), check in store (ochre: unknown), unavailable (berry).
 * "Unknown" never borrows the in-stock styling.
 */
export function StockChip({ status, compact = false }: { status: Availability; compact?: boolean }) {
  const map = {
    available: { cls: 'bg-sage-100 text-forest', Icon: Check },
    unknown: { cls: 'bg-ochre-50 text-ochre ring-1 ring-ochre-200', Icon: HelpCircle },
    unavailable: { cls: 'bg-berry-50 text-berry ring-1 ring-berry-200', Icon: X },
  }[status]
  return (
    <span className={cx('inline-flex shrink-0 items-center gap-1 rounded-full font-semibold leading-none whitespace-nowrap',
      compact ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-[12px]', map.cls)}>
      <map.Icon size={compact ? 11 : 12} strokeWidth={2.6} aria-hidden />
      {AVAILABILITY_LABELS[status]}
    </span>
  )
}

/** One-line availability summary for a recipe at a store, coloured by its worst state. */
export function AvailabilityLine({ a, className }: { a: RecipeAvailability; className?: string }) {
  const tone = a.unavailable > 0 ? 'text-berry' : a.unknown > 0 ? 'text-ochre' : 'text-forest'
  return (
    <p className={cx('flex items-center gap-1.5 text-[12.5px] font-medium', tone, className)}>
      <Store size={14} aria-hidden className="shrink-0" />
      <span className="min-w-0">{availabilitySummary(a)}</span>
    </p>
  )
}
