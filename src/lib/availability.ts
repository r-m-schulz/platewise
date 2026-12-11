import { DEMO_ORIGIN } from '../data/stores'
import type { Dataset, Ingredient, Pack, Recipe, Store, StoreProduct } from './types'

/**
 * Store availability — simulated, rule-based.
 *
 * Golden rule (same as for allergens): only an explicit "in stock" record is
 * treated as available. A product that is listed without a status, or an
 * ingredient with no record in the store's sample catalogue, is UNKNOWN —
 * never assumed to be available, and never assumed to be unavailable either.
 */
export type Availability = 'available' | 'unavailable' | 'unknown'

export interface IngredientAvailability {
  ingredientId: string
  ingredientName: string
  status: Availability
  /** Plain-language reason shown to the user. */
  reason: string
  product: StoreProduct | null
}

export interface RecipeAvailability {
  storeId: string
  storeName: string
  items: IngredientAvailability[]
  available: number
  unavailable: number
  unknown: number
  total: number
  /** True only when EVERY ingredient is confirmed in stock. */
  allAvailable: boolean
}

export const AVAILABILITY_LABELS: Record<Availability, string> = {
  available: 'In stock',
  unavailable: 'Unavailable',
  unknown: 'Check in store',
}

export function ingredientAvailability(store: Store, ing: Ingredient): IngredientAvailability {
  const product = store.products[ing.id] ?? null
  const base = { ingredientId: ing.id, ingredientName: ing.name, product }
  if (!product) {
    return { ...base, status: 'unknown', reason: `No record in ${store.name}’s sample catalogue.` }
  }
  switch (product.status) {
    case 'in-stock':
      return { ...base, status: 'available', reason: 'In stock (simulated).' }
    case 'out-of-stock':
      return { ...base, status: 'unavailable', reason: 'Out of stock (simulated).' }
    case 'not-stocked':
      return { ...base, status: 'unavailable', reason: `Not sold at ${store.name}.` }
    case 'unknown':
      return { ...base, status: 'unknown', reason: 'Listed, but no availability recorded.' }
  }
}

export function recipeAvailability(recipe: Recipe, ds: Dataset, store: Store): RecipeAvailability {
  const seen = new Set<string>()
  const items: IngredientAvailability[] = []
  for (const ri of recipe.ingredients) {
    if (seen.has(ri.ingredientId)) continue
    seen.add(ri.ingredientId)
    const ing = ds.ingredients[ri.ingredientId]
    if (!ing) throw new Error(`Unknown ingredient "${ri.ingredientId}"`)
    items.push(ingredientAvailability(store, ing))
  }
  const count = (s: Availability) => items.filter((i) => i.status === s).length
  const available = count('available')
  return {
    storeId: store.id,
    storeName: store.name,
    items,
    available,
    unavailable: count('unavailable'),
    unknown: count('unknown'),
    total: items.length,
    allAvailable: available === items.length,
  }
}

/** Short summary such as "1 unavailable, 2 to check". */
export function availabilitySummary(a: RecipeAvailability): string {
  if (a.allAvailable) return `All ${a.total} ingredients in stock`
  const parts: string[] = []
  if (a.unavailable) parts.push(`${a.unavailable} unavailable`)
  if (a.unknown) parts.push(`${a.unknown} to check`)
  return `${a.available} of ${a.total} in stock, ${parts.join(', ')}`
}

export interface PricedPack {
  pack: Pack
  /** Where the price came from: the selected store's product, or the reference estimate. */
  source: 'store' | 'reference'
}

/**
 * The pack used for pricing and quantities: the store's own product pack when
 * it has a price, otherwise the reference pack (which may itself be unpriced).
 */
export function packFor(ing: Ingredient, store: Store | null): PricedPack {
  const product = store?.products[ing.id]
  if (product?.pack && product.pack.price !== null) return { pack: product.pack, source: 'store' }
  return { pack: ing.pack, source: 'reference' }
}

/** Illustrative distance from the demo map's fixed starting point. Not GPS. */
export function demoDistanceKm(store: Store): number {
  const d = Math.hypot(store.map.x - DEMO_ORIGIN.x, store.map.y - DEMO_ORIGIN.y)
  return Math.round(d * 0.06 * 10) / 10
}
