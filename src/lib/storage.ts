import { RULES } from './recommend'
import { DEFAULT_PREFS } from './defaults'
import type { Dataset, DietGoal, Preferences } from './types'

/**
 * Local persistence (this browser only). Saves preferences, the selected
 * store and the current shopping list with its ticks, so they survive a
 * reload. No account, server or profile: clearing site data removes it.
 * Data-gap simulations are deliberately NOT saved.
 *
 * Everything read back is validated; anything invalid falls back to defaults.
 */
export const STORAGE_KEY = 'platewise:v1'

export interface SavedState {
  prefs: Preferences
  list: { recipeId: string; servings: number } | null
  collected: string[]
  includeStaples: boolean
  showHeldBack: boolean
}

export const DEFAULT_STATE: SavedState = {
  prefs: DEFAULT_PREFS,
  list: null,
  collected: [],
  includeStaples: false,
  showHeldBack: true,
}

type KV = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>

/** localStorage, or null where the browser blocks it (private mode, sandboxed frames). */
export function browserStorage(): KV | null {
  try {
    const s = window.localStorage
    const probe = `${STORAGE_KEY}:probe`
    s.setItem(probe, '1')
    s.removeItem(probe)
    return s
  } catch {
    return null
  }
}

const GOALS: DietGoal[] = ['any', 'high-protein', 'vegetarian', 'gluten-free']
const PREP = [null, 15, 30, 45]
const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null

function validPrefs(v: unknown, ds: Dataset): Preferences {
  const d = DEFAULT_PREFS
  if (!isObj(v)) return d
  const budget = Number(v.maxBudget)
  const budgetOk =
    Number.isFinite(budget) &&
    budget >= RULES.budgetMin &&
    budget <= RULES.budgetMax &&
    Math.abs(budget / RULES.budgetStep - Math.round(budget / RULES.budgetStep)) < 1e-9
  const servings = Number(v.servings)
  return {
    goal: GOALS.includes(v.goal as DietGoal) ? (v.goal as DietGoal) : d.goal,
    maxBudget: budgetOk ? budget : d.maxBudget,
    servings: Number.isInteger(servings) && servings >= 1 && servings <= 6 ? servings : d.servings,
    maxPrep: PREP.includes(v.maxPrep as number | null) ? (v.maxPrep as number | null) : d.maxPrep,
    storeId: typeof v.storeId === 'string' && ds.stores[v.storeId] ? v.storeId : d.storeId,
    onlyAvailable: typeof v.onlyAvailable === 'boolean' ? v.onlyAvailable : d.onlyAvailable,
  }
}

export function loadState(storage: KV | null, ds: Dataset): SavedState {
  if (!storage) return DEFAULT_STATE
  let raw: unknown
  try {
    const text = storage.getItem(STORAGE_KEY)
    if (!text) return DEFAULT_STATE
    raw = JSON.parse(text)
  } catch {
    return DEFAULT_STATE
  }
  if (!isObj(raw)) return DEFAULT_STATE
  const l = raw.list
  const list =
    isObj(l) && typeof l.recipeId === 'string' && ds.recipes.some((r) => r.id === l.recipeId) &&
    Number.isInteger(l.servings) && (l.servings as number) >= 1 && (l.servings as number) <= 6
      ? { recipeId: l.recipeId, servings: l.servings as number }
      : null
  const known = new Set(Object.keys(ds.ingredients))
  return {
    prefs: validPrefs(raw.prefs, ds),
    list,
    collected: list && Array.isArray(raw.collected) ? raw.collected.filter((x): x is string => typeof x === 'string' && known.has(x)) : [],
    includeStaples: typeof raw.includeStaples === 'boolean' ? raw.includeStaples : DEFAULT_STATE.includeStaples,
    showHeldBack: typeof raw.showHeldBack === 'boolean' ? raw.showHeldBack : DEFAULT_STATE.showHeldBack,
  }
}

export function saveState(storage: KV | null, state: SavedState): boolean {
  if (!storage) return false
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(state))
    return true
  } catch {
    return false
  }
}

export function clearState(storage: KV | null): void {
  try {
    storage?.removeItem(STORAGE_KEY)
  } catch {
    /* storage unavailable: nothing to clear */
  }
}
