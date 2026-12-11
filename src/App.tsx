import { ListChecks, Settings, SlidersHorizontal, Store, UtensilsCrossed } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { DEMO_DATASET } from './data'
import { Wordmark } from './components/Wordmark'
import { cx } from './lib/cx'
import { DEFAULT_PREFS } from './lib/defaults'
import { browserStorage, clearState, DEFAULT_STATE, loadState, saveState } from './lib/storage'
import { recommend } from './lib/recommend'
import { type Route, useHashRoute } from './lib/router'
import { applyScenarios } from './lib/scenarios'
import { buildShoppingList, toggleCollected } from './lib/shopping'
import type { Preferences } from './lib/types'
import { DataScreen } from './screens/DataScreen'
import { DiscoverScreen } from './screens/DiscoverScreen'
import { ListScreen } from './screens/ListScreen'
import { PreferencesScreen } from './screens/PreferencesScreen'
import { RecipeScreen } from './screens/RecipeScreen'
import { SettingsScreen } from './screens/SettingsScreen'
import { StoreScreen } from './screens/StoreScreen'

// Demo Data & Testing is reached from Settings (header), not from the main navigation.
const TABS: Array<{ route: Route['name']; label: string; icon: typeof SlidersHorizontal }> = [
  { route: 'plan', label: 'Plan', icon: SlidersHorizontal },
  { route: 'store', label: 'Store', icon: Store },
  { route: 'recipes', label: 'Recipes', icon: UtensilsCrossed },
  { route: 'list', label: 'List', icon: ListChecks },
]

export default function App() {
  const { route, navigate } = useHashRoute()

  // Preferences, store, list and ticks are saved in this browser only (no account,
  // no server). Data-gap simulations are deliberately not saved.
  const [storage] = useState(browserStorage)
  const [saved] = useState(() => loadState(storage, DEMO_DATASET))
  const [prefs, setPrefs] = useState<Preferences>(saved.prefs)
  const [gaps, setGaps] = useState<string[]>([])
  const [showHeldBack, setShowHeldBack] = useState(saved.showHeldBack)
  const [listSpec, setListSpec] = useState<{ recipeId: string; servings: number } | null>(saved.list)
  const [collected, setCollected] = useState<Set<string>>(() => new Set(saved.collected))
  const [includeStaples, setIncludeStaples] = useState(saved.includeStaples)

  useEffect(() => {
    saveState(storage, { prefs, list: listSpec, collected: [...collected], includeStaples, showHeldBack })
  }, [storage, prefs, listSpec, collected, includeStaples, showHeldBack])

  const clearSaved = () => {
    clearState(storage)
    setPrefs(DEFAULT_STATE.prefs)
    setListSpec(DEFAULT_STATE.list)
    setCollected(new Set())
    setIncludeStaples(DEFAULT_STATE.includeStaples)
    setShowHeldBack(DEFAULT_STATE.showHeldBack)
    setGaps([])
  }

  const dataset = useMemo(() => applyScenarios(DEMO_DATASET, gaps), [gaps])
  const result = useMemo(() => recommend(prefs, dataset), [prefs, dataset])

  const list = useMemo(() => {
    if (!listSpec) return null
    const recipe = dataset.recipes.find((r) => r.id === listSpec.recipeId)
    return recipe ? buildShoppingList(recipe, listSpec.servings, dataset, prefs.storeId) : null
  }, [listSpec, dataset, prefs.storeId])

  const updatePrefs = (patch: Partial<Preferences>) => setPrefs((p) => ({ ...p, ...patch }))

  const createList = (recipeId: string, servings: number) => {
    const changed = !listSpec || listSpec.recipeId !== recipeId
    setListSpec({ recipeId, servings })
    if (changed) setCollected(new Set())
    navigate({ name: 'list' })
  }

  const activeTab: Route['name'] = route.name === 'recipe' ? 'recipes' : route.name
  const remaining = list ? list.items.filter((i) => !collected.has(i.ingredientId)).length : 0

  let screen
  switch (route.name) {
    case 'plan':
      screen = (
        <PreferencesScreen prefs={prefs} dataset={dataset} onChange={updatePrefs} matchCount={result.matches.length}
          onSubmit={() => navigate({ name: 'recipes' })}
          onChangeStore={() => navigate({ name: 'store' })} />
      )
      break
    case 'store':
      screen = (
        <StoreScreen dataset={dataset} selectedId={prefs.storeId}
          onSelect={(storeId) => updatePrefs({ storeId })}
          onContinue={() => navigate({ name: 'recipes' })} />
      )
      break
    case 'recipes':
      screen = (
        <DiscoverScreen prefs={prefs} result={result} showHeldBack={showHeldBack}
          onOpen={(id) => navigate({ name: 'recipe', id })}
          onEdit={() => navigate({ name: 'plan' })}
          onApply={updatePrefs}
          onReset={() => setPrefs({ ...DEFAULT_PREFS, storeId: prefs.storeId })}
          onOpenData={() => navigate({ name: 'data' })}
          onChangeStore={() => navigate({ name: 'store' })} />
      )
      break
    case 'recipe':
      screen = (
        <RecipeScreen id={route.id} prefs={prefs} dataset={dataset}
          onServings={(servings) => updatePrefs({ servings })}
          onBack={() => (window.history.length > 1 ? window.history.back() : navigate({ name: 'recipes' }))}
          onCreateList={createList}
          onSwitchStore={(storeId) => updatePrefs({ storeId })}
          listRecipeId={listSpec?.recipeId ?? null} />
      )
      break
    case 'list':
      screen = (
        <ListScreen list={list} collected={collected} includeStaples={includeStaples}
          onToggle={(id) => setCollected((c) => toggleCollected(c, id))}
          onClear={() => setCollected(new Set())}
          onIncludeStaples={setIncludeStaples}
          onBrowse={() => navigate({ name: 'recipes' })}
          onOpenRecipe={(id) => navigate({ name: 'recipe', id })}
          onChangeStore={() => navigate({ name: 'store' })} />
      )
      break
    case 'data':
      screen = (
        <DataScreen dataset={dataset} prefs={prefs} gaps={gaps} onGaps={setGaps}
          showHeldBack={showHeldBack} onShowHeldBack={setShowHeldBack}
          canSave={storage !== null} onClearSaved={clearSaved}
          onBack={() => navigate({ name: 'settings' })} />
      )
      break
    case 'settings':
      screen = <SettingsScreen onOpenDemoData={() => navigate({ name: 'data' })} />
      break
  }

  return (
    <div className="min-h-dvh">
      <header className="sticky top-0 z-30 border-b border-line/70 bg-ivory/92 backdrop-blur-sm">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-5">
          <button type="button" onClick={() => navigate({ name: 'plan' })} aria-label="Platewise, go to plan">
            <Wordmark />
          </button>
          <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
            {TABS.map((t) => (
              <button key={t.route} type="button" onClick={() => navigate({ name: t.route } as Route)}
                aria-current={activeTab === t.route ? 'page' : undefined}
                className={cx('rounded-full px-4 py-2 text-[14px] font-semibold transition',
                  activeTab === t.route ? 'bg-forest text-ivory' : 'text-muted hover:text-forest')}>
                {t.label}
              </button>
            ))}
          </nav>
          <div className="flex items-center gap-2 md:ml-2">
            <button type="button" onClick={() => navigate({ name: 'data' })}
              className="rounded-full bg-tangerine-50 px-3 py-1.5 text-[12px] font-semibold text-tangerine-700 ring-1 ring-tangerine/25 md:hidden">
              Demo data
            </button>
            <button type="button" onClick={() => navigate({ name: 'settings' })} aria-label="Settings"
              aria-current={route.name === 'settings' || route.name === 'data' ? 'page' : undefined}
              className={cx('grid size-10 place-items-center rounded-full transition',
                route.name === 'settings' || route.name === 'data' ? 'bg-sage-100 text-forest' : 'text-muted hover:text-forest')}>
              <Settings size={19} />
            </button>
          </div>
        </div>
      </header>

      <main key={route.name === 'recipe' ? `recipe-${route.id}` : route.name} className="animate-fade pb-28 md:pb-16">
        {screen}
      </main>

      <nav aria-label="Main"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-paper/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-sm md:hidden">
        <div className="mx-auto grid max-w-md grid-cols-4">
          {TABS.map((t) => {
            const active = activeTab === t.route
            const Icon = t.icon
            return (
              <button key={t.route} type="button" onClick={() => navigate({ name: t.route } as Route)}
                aria-current={active ? 'page' : undefined}
                className={cx('relative flex min-h-16 flex-col items-center justify-center gap-1 text-[11px] font-semibold transition',
                  active ? 'text-forest' : 'text-faint')}>
                <span className={cx('grid h-8 w-12 place-items-center rounded-full transition', active && 'bg-sage-100')}>
                  <Icon size={20} strokeWidth={active ? 2.3 : 1.9} />
                </span>
                {t.label}
                {t.route === 'list' && list && remaining > 0 && (
                  <span className="tabular absolute top-2 left-1/2 ml-3 grid min-w-5 place-items-center rounded-full bg-tangerine px-1 text-[10px] leading-5 text-white">
                    {remaining}
                  </span>
                )}
              </button>
            )
          })}
        </div>
      </nav>
    </div>
  )
}
