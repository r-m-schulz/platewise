import { type RecipeAvailability, packFor, recipeAvailability } from './availability'
import type { Allergen, Dataset, DietGoal, Ingredient, Preferences, Recipe, Store } from './types'

/**
 * Platewise V1 recommendation engine — transparent, deterministic rules.
 *
 * No machine learning or language model is involved at runtime. Every
 * decision below can be traced to a named rule and a field in the dataset.
 *
 * Golden rule for data reliability: a missing value (`null`) is UNKNOWN.
 * It is never treated as "safe", "vegetarian", "gluten-free", "in stock" or
 * "zero". Recipes whose fit cannot be confirmed are HELD BACK, not matched.
 */

// ── Rule thresholds (kept in one place so they can be documented) ──────────
export const RULES = {
  /** Minimum estimated protein per serving for "High protein". */
  highProteinMin: 30,
  /** Maximum preparation time for "Quick to prepare". */
  quickMaxMinutes: 20,
  /** Cost at or below this share of the budget earns "Budget-friendly". */
  budgetFriendlyShare: 0.6,
  /** Budget control limits used by the UI and by suggestions. */
  budgetMin: 1.5,
  budgetMax: 8,
  budgetStep: 0.5,
} as const

/** Maximum points per score part (total 100). */
export const WEIGHTS = { goal: 35, budget: 25, time: 15, store: 15, data: 10 } as const

export const GOAL_LABELS: Record<DietGoal, string> = {
  any: 'No preference',
  'high-protein': 'High protein',
  vegetarian: 'Vegetarian',
  'gluten-free': 'Gluten-free',
}

export type CheckStatus = 'pass' | 'fail' | 'unknown'

export interface Check {
  status: CheckStatus
  /** Plain-language explanation shown to the user. */
  reason: string
}

export interface CostSummary {
  /**
   * Estimated cost of ONE serving in whole cents, based on the share of each
   * pack the recipe actually uses. Unpriced ingredients contribute nothing,
   * so when `complete` is false this is a lower bound.
   */
  perServingCents: number
  complete: boolean
  unpriced: string[]
  /** Ingredients priced with the reference estimate because the store had no price. */
  referencePriced: string[]
}

export interface AllergenSummary {
  contains: Allergen[]
  mayContain: Allergen[]
  /** Names of ingredients whose allergen information is missing. */
  missingFor: string[]
}

export type WarningId = 'price' | 'allergens' | 'nutrition' | 'vegetarian'

export interface DataWarning {
  id: WarningId
  message: string
}

export interface MatchLabel {
  id: string
  text: string
  tone: 'positive' | 'caution'
}

export interface ScorePart {
  id: 'goal' | 'budget' | 'time' | 'store' | 'data'
  label: string
  points: number
  max: number
  explanation: string
}

export type EvaluationStatus = 'match' | 'held-back' | 'excluded'
export type ExclusionReason = 'goal' | 'budget' | 'time' | 'store'

export interface Evaluation {
  recipe: Recipe
  status: EvaluationStatus
  goal: Check
  cost: CostSummary
  withinBudget: boolean
  withinTime: boolean
  /** Availability at the selected store, or null when no store is selected. */
  availability: RecipeAvailability | null
  /** Which preferences ruled the recipe out (empty for matches / held back). */
  excludedBy: ExclusionReason[]
  /** Why a held-back recipe could not be confirmed (empty otherwise). */
  heldBackReasons: string[]
  labels: MatchLabel[]
  warnings: DataWarning[]
  score: { total: number; parts: ScorePart[] }
}

export interface Suggestion {
  id: string
  label: string
  detail: string
  patch: Partial<Preferences>
  resultCount: number
}

export interface RecommendationResult {
  matches: Evaluation[]
  heldBack: Evaluation[]
  excluded: Evaluation[]
  suggestions: Suggestion[]
}

// ── Helpers ─────────────────────────────────────────────────────────────────

function ingredientsOf(recipe: Recipe, ds: Dataset): Array<{ ing: Ingredient; perServing: number }> {
  return recipe.ingredients.map((ri) => {
    const ing = ds.ingredients[ri.ingredientId]
    if (!ing) throw new Error(`Unknown ingredient "${ri.ingredientId}" in recipe "${recipe.id}"`)
    return { ing, perServing: ri.perServing }
  })
}

export function formatList(items: string[]): string {
  if (items.length <= 1) return items.join('')
  return `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`
}

const lower = (s: string) => s.charAt(0).toLowerCase() + s.slice(1)

export function storeOf(ds: Dataset, storeId: string | null | undefined): Store | null {
  return storeId ? (ds.stores[storeId] ?? null) : null
}

// ── Cost ────────────────────────────────────────────────────────────────────

/**
 * Per-serving cost. With a store, each ingredient uses the store's own pack
 * price where one exists, otherwise the reference estimate (named in
 * `referencePriced`). Without a store, reference estimates are used throughout.
 */
export function recipeCost(recipe: Recipe, ds: Dataset, store: Store | null = null): CostSummary {
  let raw = 0
  const unpriced: string[] = []
  const referencePriced: string[] = []
  for (const { ing, perServing } of ingredientsOf(recipe, ds)) {
    const { pack, source } = packFor(ing, store)
    if (pack.price === null) {
      unpriced.push(ing.name)
      continue
    }
    if (store && source === 'reference') referencePriced.push(ing.name)
    raw += (perServing / pack.size) * pack.price
  }
  return { perServingCents: Math.round(raw * 100), complete: unpriced.length === 0, unpriced, referencePriced }
}

// ── Dietary checks ──────────────────────────────────────────────────────────

export function checkHighProtein(recipe: Recipe): Check {
  if (!recipe.nutrition) {
    return { status: 'unknown', reason: 'Protein estimate missing, so high protein cannot be confirmed.' }
  }
  const p = recipe.nutrition.protein
  return p >= RULES.highProteinMin
    ? { status: 'pass', reason: `About ${p} g protein per serving (rule: at least ${RULES.highProteinMin} g).` }
    : { status: 'fail', reason: `About ${p} g protein per serving, below the ${RULES.highProteinMin} g rule.` }
}

export function checkVegetarian(recipe: Recipe, ds: Dataset): Check {
  const items = ingredientsOf(recipe, ds).map((x) => x.ing)
  const meat = items.filter((i) => i.vegetarian === false)
  if (meat.length) {
    return { status: 'fail', reason: `Contains ${formatList(meat.map((i) => lower(i.name)))}.` }
  }
  const unknown = items.filter((i) => i.vegetarian === null)
  if (unknown.length) {
    return {
      status: 'unknown',
      reason: `Vegetarian status not confirmed for ${formatList(unknown.map((i) => lower(i.name)))}.`,
    }
  }
  return { status: 'pass', reason: 'Every ingredient is marked vegetarian in the demo data.' }
}

export function checkGlutenFree(recipe: Recipe, ds: Dataset): Check {
  const items = ingredientsOf(recipe, ds).map((x) => x.ing)
  const contains = items.filter((i) => i.allergens?.contains.includes('gluten'))
  if (contains.length) {
    return { status: 'fail', reason: `Contains gluten (${formatList(contains.map((i) => lower(i.name)))}).` }
  }
  const may = items.filter((i) => i.allergens?.mayContain.includes('gluten'))
  if (may.length) {
    return { status: 'fail', reason: `${formatList(may.map((i) => i.name))} may contain gluten.` }
  }
  const missing = items.filter((i) => i.allergens === null)
  if (missing.length) {
    return {
      status: 'unknown',
      reason: `Allergen information missing for ${formatList(missing.map((i) => lower(i.name)))}, so a gluten-free claim is withheld.`,
    }
  }
  return {
    status: 'pass',
    reason: 'No gluten ingredients or “may contain” warnings are listed in the demo data.',
  }
}

export function checkGoal(goal: DietGoal, recipe: Recipe, ds: Dataset): Check {
  switch (goal) {
    case 'any':
      return { status: 'pass', reason: 'No dietary goal selected, so every recipe is considered.' }
    case 'high-protein':
      return checkHighProtein(recipe)
    case 'vegetarian':
      return checkVegetarian(recipe, ds)
    case 'gluten-free':
      return checkGlutenFree(recipe, ds)
  }
}

export function allergenSummary(recipe: Recipe, ds: Dataset): AllergenSummary {
  const contains = new Set<Allergen>()
  const mayContain = new Set<Allergen>()
  const missingFor: string[] = []
  for (const { ing } of ingredientsOf(recipe, ds)) {
    if (!ing.allergens) {
      missingFor.push(ing.name)
      continue
    }
    ing.allergens.contains.forEach((a) => contains.add(a))
    ing.allergens.mayContain.forEach((a) => mayContain.add(a))
  }
  contains.forEach((a) => mayContain.delete(a))
  return { contains: [...contains].sort(), mayContain: [...mayContain].sort(), missingFor }
}

export function dataWarnings(recipe: Recipe, ds: Dataset, store: Store | null = null): DataWarning[] {
  const warnings: DataWarning[] = []
  const cost = recipeCost(recipe, ds, store)
  if (!cost.complete) {
    warnings.push({ id: 'price', message: `No price for ${formatList(cost.unpriced.map(lower))}; cost shown is partial.` })
  }
  const allergens = allergenSummary(recipe, ds)
  if (allergens.missingFor.length) {
    warnings.push({
      id: 'allergens',
      message: `Allergen information missing for ${formatList(allergens.missingFor.map(lower))}.`,
    })
  }
  if (!recipe.nutrition) {
    warnings.push({ id: 'nutrition', message: 'Nutrition estimates missing for this recipe.' })
  }
  const veg = ingredientsOf(recipe, ds).filter((x) => x.ing.vegetarian === null)
  if (veg.length) {
    warnings.push({
      id: 'vegetarian',
      message: `Vegetarian status unconfirmed for ${formatList(veg.map((x) => lower(x.ing.name)))}.`,
    })
  }
  return warnings
}

// ── Scoring ─────────────────────────────────────────────────────────────────

const round1 = (n: number) => Math.round(n * 10) / 10

function scoreRecipe(
  recipe: Recipe,
  prefs: Preferences,
  goal: Check,
  cost: CostSummary,
  availability: RecipeAvailability | null,
  warnings: DataWarning[],
): { total: number; parts: ScorePart[] } {
  // Goal fit. High protein rewards more protein, capped at 50 g.
  let goalPts = 0
  let goalExp = 'Does not meet the dietary goal.'
  if (goal.status === 'pass') {
    if (prefs.goal === 'high-protein' && recipe.nutrition) {
      goalPts = WEIGHTS.goal * Math.min(recipe.nutrition.protein / 50, 1)
      goalExp = `${recipe.nutrition.protein} g protein out of a 50 g reference.`
    } else {
      goalPts = WEIGHTS.goal
      goalExp = prefs.goal === 'any' ? 'No dietary goal selected.' : `Meets the ${GOAL_LABELS[prefs.goal].toLowerCase()} rule.`
    }
  }

  // Budget fit. Cheaper relative to the budget scores higher.
  const costEur = cost.perServingCents / 100
  const share = prefs.maxBudget > 0 ? costEur / prefs.maxBudget : 1
  const budgetPts = WEIGHTS.budget * Math.max(0, 1 - share)
  const budgetExp = `Uses ${Math.round(share * 100)}% of your per-serving budget.`

  // Time fit. Quicker scores higher; 60+ minutes scores zero.
  const timePts = WEIGHTS.time * Math.max(0, 1 - Math.min(recipe.prepMinutes, 60) / 60)
  const timeExp = `${recipe.prepMinutes} minutes, measured against a 60-minute scale.`

  // Store fit. Share of ingredients CONFIRMED in stock; unknown counts as zero.
  const storePts = availability ? WEIGHTS.store * (availability.available / availability.total) : 0
  const storeExp = availability
    ? `${availability.available} of ${availability.total} ingredients confirmed in stock at ${availability.storeName}.`
    : 'No store selected.'

  // Data completeness. Each type of gap costs 4 points.
  const dataPts = Math.max(0, WEIGHTS.data - 4 * warnings.length)
  const dataExp = warnings.length
    ? `${warnings.length} data gap${warnings.length > 1 ? 's' : ''} in this recipe.`
    : 'No known data gaps.'

  const parts: ScorePart[] = [
    { id: 'goal', label: 'Goal fit', points: round1(goalPts), max: WEIGHTS.goal, explanation: goalExp },
    { id: 'budget', label: 'Budget fit', points: round1(budgetPts), max: WEIGHTS.budget, explanation: budgetExp },
    { id: 'time', label: 'Time fit', points: round1(timePts), max: WEIGHTS.time, explanation: timeExp },
    { id: 'store', label: 'In stock at your store', points: round1(storePts), max: WEIGHTS.store, explanation: storeExp },
    { id: 'data', label: 'Data completeness', points: round1(dataPts), max: WEIGHTS.data, explanation: dataExp },
  ]
  return { total: Math.round(goalPts + budgetPts + timePts + storePts + dataPts), parts }
}

// ── Evaluation ──────────────────────────────────────────────────────────────

export function evaluateRecipe(recipe: Recipe, prefs: Preferences, ds: Dataset): Evaluation {
  const store = storeOf(ds, prefs.storeId)
  const goal = checkGoal(prefs.goal, recipe, ds)
  const cost = recipeCost(recipe, ds, store)
  // Compare in whole cents, the same figure the interface displays.
  const withinBudget = cost.perServingCents <= Math.round(prefs.maxBudget * 100)
  const withinTime = prefs.maxPrep === null || recipe.prepMinutes <= prefs.maxPrep
  const availability = store ? recipeAvailability(recipe, ds, store) : null
  const warnings = dataWarnings(recipe, ds, store)

  const excludedBy: ExclusionReason[] = []
  if (goal.status === 'fail') excludedBy.push('goal')
  if (!withinBudget) excludedBy.push('budget')
  if (!withinTime) excludedBy.push('time')
  if (prefs.onlyAvailable && availability && availability.unavailable > 0) excludedBy.push('store')

  const heldBackReasons: string[] = []
  if (goal.status === 'unknown') heldBackReasons.push(goal.reason)
  if (prefs.onlyAvailable && availability && availability.unknown > 0) {
    const names = availability.items.filter((i) => i.status === 'unknown').map((i) => lower(i.ingredientName))
    heldBackReasons.push(`Availability not confirmed at ${availability.storeName} for ${formatList(names)}.`)
  }

  let status: EvaluationStatus
  if (excludedBy.length) status = 'excluded'
  else if (heldBackReasons.length) status = 'held-back'
  else status = 'match'

  const labels: MatchLabel[] = []
  if (status === 'match') {
    labels.push({ id: 'budget', text: cost.complete ? 'Within your budget' : 'Within budget (priced items)', tone: 'positive' })
    if (cost.complete && cost.perServingCents <= prefs.maxBudget * 100 * RULES.budgetFriendlyShare) {
      labels.push({ id: 'budget-friendly', text: 'Budget-friendly', tone: 'positive' })
    }
    if (recipe.nutrition && recipe.nutrition.protein >= RULES.highProteinMin) {
      labels.push({ id: 'protein', text: 'High protein', tone: 'positive' })
    }
    if (recipe.prepMinutes <= RULES.quickMaxMinutes) {
      labels.push({ id: 'quick', text: 'Quick to prepare', tone: 'positive' })
    }
    if (prefs.goal === 'vegetarian') labels.push({ id: 'veg', text: 'Vegetarian', tone: 'positive' })
    if (prefs.goal === 'gluten-free') {
      labels.push({ id: 'gf', text: 'No gluten ingredients listed', tone: 'positive' })
    }
  }
  for (const w of warnings) {
    const text = {
      price: 'Price incomplete',
      allergens: 'Allergen info incomplete',
      nutrition: 'Nutrition missing',
      vegetarian: 'Vegetarian status unconfirmed',
    }[w.id]
    labels.push({ id: `warn-${w.id}`, text, tone: 'caution' })
  }

  return {
    recipe,
    status,
    goal,
    cost,
    withinBudget,
    withinTime,
    availability,
    excludedBy,
    heldBackReasons,
    labels,
    warnings,
    score: scoreRecipe(recipe, prefs, goal, cost, availability, warnings),
  }
}

function byRank(a: Evaluation, b: Evaluation): number {
  return (
    b.score.total - a.score.total ||
    a.cost.perServingCents - b.cost.perServingCents ||
    a.recipe.title.localeCompare(b.recipe.title)
  )
}

export function recommend(prefs: Preferences, ds: Dataset, withSuggestions = true): RecommendationResult {
  const evaluations = ds.recipes.map((r) => evaluateRecipe(r, prefs, ds))
  const matches = evaluations.filter((e) => e.status === 'match').sort(byRank)
  const heldBack = evaluations.filter((e) => e.status === 'held-back').sort(byRank)
  const excluded = evaluations.filter((e) => e.status === 'excluded').sort(byRank)
  const suggestions = withSuggestions && matches.length === 0 ? suggestAdjustments(prefs, ds, evaluations) : []
  return { matches, heldBack, excluded, suggestions }
}

// ── No-match suggestions ────────────────────────────────────────────────────

const euro = (n: number) => `€${n.toFixed(2)}`
const would = (n: number) => `${n} recipe${n === 1 ? '' : 's'} would match`

export function suggestAdjustments(prefs: Preferences, ds: Dataset, evaluations: Evaluation[]): Suggestion[] {
  const count = (patch: Partial<Preferences>) => recommend({ ...prefs, ...patch }, ds, false).matches.length
  const out: Suggestion[] = []

  // 1. Raise the budget to the cheapest recipe blocked only by budget.
  const blockedByBudget = evaluations.filter(
    (e) => e.goal.status === 'pass' && e.withinTime && !e.withinBudget,
  )
  if (blockedByBudget.length) {
    const cheapest = Math.min(...blockedByBudget.map((e) => e.cost.perServingCents)) / 100
    const step = RULES.budgetStep
    const newBudget = Math.min(RULES.budgetMax, Math.ceil(cheapest / step - 1e-9) * step)
    if (newBudget > prefs.maxBudget) {
      const n = count({ maxBudget: newBudget })
      out.push({ id: 'budget', label: `Raise budget to ${euro(newBudget)}`, detail: would(n), patch: { maxBudget: newBudget }, resultCount: n })
    }
  }

  // 2. Remove the preparation-time limit.
  if (prefs.maxPrep !== null) {
    const n = count({ maxPrep: null })
    out.push({ id: 'time', label: 'Remove the time limit', detail: would(n), patch: { maxPrep: null }, resultCount: n })
  }

  // 3. Relax the "fully in stock" filter, or try the other demonstration store.
  if (prefs.onlyAvailable) {
    const n = count({ onlyAvailable: false })
    out.push({
      id: 'stock',
      label: 'Include recipes with items to check',
      detail: would(n),
      patch: { onlyAvailable: false },
      resultCount: n,
    })
  }
  if (prefs.storeId) {
    for (const store of Object.values(ds.stores)) {
      if (store.id === prefs.storeId) continue
      const n = count({ storeId: store.id })
      out.push({ id: `store-${store.id}`, label: `Switch to ${store.name}`, detail: would(n), patch: { storeId: store.id }, resultCount: n })
    }
  }

  // 4. Try another dietary goal with the same budget and time.
  for (const goal of Object.keys(GOAL_LABELS) as DietGoal[]) {
    if (goal === prefs.goal) continue
    const n = count({ goal })
    out.push({
      id: `goal-${goal}`,
      label: goal === 'any' ? 'Remove the dietary goal' : `Try ${GOAL_LABELS[goal].toLowerCase()}`,
      detail: would(n),
      patch: { goal },
      resultCount: n,
    })
  }

  return out.filter((s) => s.resultCount > 0)
}
