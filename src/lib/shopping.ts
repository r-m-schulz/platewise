import { type Availability, ingredientAvailability, packFor } from './availability'
import { recipeCost, storeOf } from './recommend'
import type { Aisle, Dataset, Recipe, Unit } from './types'

/**
 * Shopping-list generation.
 *
 * Two different costs are deliberately kept apart:
 *
 *  - RECIPE COST: the value of what the recipe actually uses
 *    (per-serving cost × servings). This is what the budget filter uses.
 *  - SHELF COST: what you pay at the till, because ingredients are sold in
 *    whole packs (e.g. a 500 g pack when the recipe needs 300 g).
 *
 * Recipe cost is defined as `perServingCents × servings`, so the figure on
 * the recipe card always multiplies exactly into the list total.
 *
 * With a demonstration store selected, each line names the store's own
 * product and pack, carries its simulated availability, and the till total
 * counts only items confirmed in stock. Items to check are totalled
 * separately; unavailable items are listed but not counted.
 */

export interface ShoppingItem {
  ingredientId: string
  name: string
  aisle: Aisle
  staple: boolean
  unit: Unit
  pieceName?: [string, string]
  /** Total quantity needed for the chosen servings, in the ingredient's unit. */
  needed: number
  packSize: number
  packLabel: string
  packsToBuy: number
  packPrice: number | null
  /** packsToBuy × packPrice in cents, or null if unpriced. */
  shelfCents: number | null
  /** Where the pack and price came from. */
  priceSource: 'store' | 'reference'
  /** The store's product name, or null (no store, not stocked, or no record). */
  productName: string | null
  /** Simulated availability at the selected store; null when no store is selected. */
  availability: Availability | null
  availabilityReason: string | null
  allergenInfoMissing: boolean
  notes: string[]
}

export interface ShoppingTotals {
  servings: number
  recipeCostCents: number
  recipeCostPerServingCents: number
  /** Shelf cost of non-staple items. */
  shelfCentsExStaples: number
  /** Shelf cost including cupboard staples. */
  shelfCentsAll: number
  unpriced: string[]
  complete: boolean
}

export interface ShoppingList {
  recipeId: string
  recipeTitle: string
  storeId: string | null
  storeName: string | null
  servings: number
  items: ShoppingItem[]
  totals: ShoppingTotals
}

export const AISLE_ORDER: Aisle[] = [
  'produce',
  'meat-fish',
  'dairy-eggs',
  'bakery',
  'grains-pasta',
  'tins-jars',
  'frozen',
  'cupboard',
]

export const AISLE_LABELS: Record<Aisle, string> = {
  produce: 'Fruit & veg',
  'meat-fish': 'Meat & fish',
  'dairy-eggs': 'Chilled & dairy',
  bakery: 'Bakery',
  'grains-pasta': 'Rice, pasta & grains',
  'tins-jars': 'Tins & jars',
  frozen: 'Frozen',
  cupboard: 'Cupboard staples',
}

/** Number of whole packs needed, guarding against floating-point noise. */
export function packsNeeded(needed: number, packSize: number): number {
  if (needed <= 0) return 0
  return Math.ceil(needed / packSize - 1e-9)
}

export function buildShoppingList(
  recipe: Recipe,
  servings: number,
  ds: Dataset,
  storeId: string | null = null,
): ShoppingList {
  const store = storeOf(ds, storeId)
  if (!Number.isInteger(servings) || servings < 1) {
    throw new Error(`Servings must be a positive whole number (received ${servings})`)
  }

  // Merge duplicate ingredients (none today, but keeps the list robust).
  const merged = new Map<string, { needed: number; notes: string[] }>()
  for (const ri of recipe.ingredients) {
    const entry = merged.get(ri.ingredientId) ?? { needed: 0, notes: [] }
    entry.needed += ri.perServing * servings
    if (ri.note) entry.notes.push(ri.note)
    merged.set(ri.ingredientId, entry)
  }

  const items: ShoppingItem[] = [...merged.entries()].map(([id, { needed, notes }]) => {
    const ing = ds.ingredients[id]
    if (!ing) throw new Error(`Unknown ingredient "${id}"`)
    const { pack, source } = packFor(ing, store)
    const packsToBuy = packsNeeded(needed, pack.size)
    const price = pack.price
    const avail = store ? ingredientAvailability(store, ing) : null
    return {
      ingredientId: id,
      name: ing.name,
      aisle: ing.aisle,
      staple: Boolean(ing.staple),
      unit: ing.unit,
      pieceName: ing.pieceName,
      needed,
      packSize: pack.size,
      packLabel: pack.label,
      packsToBuy,
      packPrice: price,
      shelfCents: price === null ? null : packsToBuy * Math.round(price * 100),
      priceSource: source,
      productName: avail?.product?.name ?? null,
      availability: avail?.status ?? null,
      availabilityReason: avail?.reason ?? null,
      allergenInfoMissing: ing.allergens === null,
      notes,
    }
  })

  items.sort(
    (a, b) => AISLE_ORDER.indexOf(a.aisle) - AISLE_ORDER.indexOf(b.aisle) || a.name.localeCompare(b.name),
  )

  const cost = recipeCost(recipe, ds, store)
  const sum = (xs: ShoppingItem[]) => xs.reduce((t, i) => t + (i.shelfCents ?? 0), 0)

  return {
    recipeId: recipe.id,
    recipeTitle: recipe.title,
    storeId: store?.id ?? null,
    storeName: store?.name ?? null,
    servings,
    items,
    totals: {
      servings,
      recipeCostCents: cost.perServingCents * servings,
      recipeCostPerServingCents: cost.perServingCents,
      shelfCentsExStaples: sum(items.filter((i) => !i.staple)),
      shelfCentsAll: sum(items),
      unpriced: items.filter((i) => i.packPrice === null).map((i) => i.name),
      complete: items.every((i) => i.packPrice !== null),
    },
  }
}

export function collectedProgress(list: ShoppingList, collected: ReadonlySet<string>) {
  const done = list.items.filter((i) => collected.has(i.ingredientId)).length
  return { done, total: list.items.length, complete: done === list.items.length && done > 0 }
}

export function toggleCollected(collected: ReadonlySet<string>, id: string): Set<string> {
  const next = new Set(collected)
  if (next.has(id)) next.delete(id)
  else next.add(id)
  return next
}

/**
 * Till totals for a store-based list.
 *  - till: items confirmed in stock (or every item when no store is selected)
 *  - toCheck: items whose availability is unknown, at their estimated price
 *  - unavailable: items the store does not have; not counted in any total
 */
export function tillSummary(list: ShoppingList, includeStaples: boolean) {
  const counted = list.items.filter((i) => includeStaples || !i.staple)
  const sum = (xs: ShoppingItem[]) => xs.reduce((t, i) => t + (i.shelfCents ?? 0), 0)
  const inStock = counted.filter((i) => i.availability === null || i.availability === 'available')
  const toCheck = counted.filter((i) => i.availability === 'unknown')
  return {
    tillCents: sum(inStock),
    tillCount: inStock.length,
    toCheckCents: sum(toCheck),
    toCheck: list.items.filter((i) => i.availability === 'unknown'),
    unavailable: list.items.filter((i) => i.availability === 'unavailable'),
    unpricedInTill: inStock.filter((i) => i.shelfCents === null).map((i) => i.name),
  }
}
