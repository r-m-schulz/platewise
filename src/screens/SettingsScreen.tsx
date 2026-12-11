import { ChevronRight, FlaskConical, Info } from 'lucide-react'
import { SectionTitle } from '../components/ui'

/**
 * Settings & About. Holds the discreet entry point to "Demo Data & Testing"
 * (the dataset, ranking rules and data-gap simulations), which is not part of
 * the main navigation. Data-quality warnings on recipes and lists are unaffected.
 */
export function SettingsScreen({ onOpenDemoData }: { onOpenDemoData: () => void }) {
  return (
    <div className="mx-auto max-w-xl px-5 pt-6">
      <h1 className="font-display text-[30px] leading-tight text-forest">Settings</h1>

      <section className="mt-6" aria-labelledby="about-title">
        <SectionTitle><span id="about-title">About Platewise</span></SectionTitle>
        <div className="flex gap-3 rounded-2xl border border-line bg-paper p-4 text-[14px] leading-relaxed text-ink/80">
          <Info size={18} className="mt-0.5 shrink-0 text-forest" aria-hidden />
          <p>
            An exploratory university prototype. Recipes are ranked with fixed, documented rules (no AI). Prices,
            nutrition, stores and stock are illustrative demo data, not live retailer information, and nothing here is
            medical or dietary advice.
          </p>
        </div>
      </section>

      <section className="mt-8" aria-labelledby="advanced-title">
        <SectionTitle><span id="advanced-title">Advanced</span></SectionTitle>
        <button type="button" onClick={onOpenDemoData} data-testid="settings-demo-data"
          className="flex w-full items-center gap-3 rounded-2xl border border-line bg-paper p-4 text-left transition hover:border-sage active:scale-[0.995]">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-sage-100 text-forest" aria-hidden>
            <FlaskConical size={19} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[15px] font-semibold text-ink">Demo Data & Testing</span>
            <span className="block text-[13px] leading-snug text-muted">
              Dataset, ranking rules, data-gap simulations and saved settings
            </span>
          </span>
          <ChevronRight size={18} className="shrink-0 text-forest" aria-hidden />
        </button>
      </section>

      <p className="mt-8 text-center text-[12px] text-faint">Platewise · Version 1 · demonstration dataset</p>
    </div>
  )
}
