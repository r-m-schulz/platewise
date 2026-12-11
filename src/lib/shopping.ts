import { recipeCost } from './recommend'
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

export function buildShoppingList(recipe: Recipe, servings: number, ds: Dataset): ShoppingList {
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
    const packsToBuy = packsNeeded(needed, ing.pack.size)
    const price = ing.pack.price
    return {
      ingredientId: id,
      name: ing.name,
      aisle: ing.aisle,
      staple: Boolean(ing.staple),
      unit: ing.unit,
      pieceName: ing.pieceName,
      needed,
      packSize: ing.pack.size,
      packLabel: ing.pack.label,
      packsToBuy,
      packPrice: price,
      shelfCents: price === null ? null : packsToBuy * Math.round(price * 100),
      allergenInfoMissing: ing.allergens === null,
      notes,
    }
  })

  items.sort(
    (a, b) => AISLE_ORDER.indexOf(a.aisle) - AISLE_ORDER.indexOf(b.aisle) || a.name.localeCompare(b.name),
  )

  const cost = recipeCost(recipe, ds)
  const sum = (xs: ShoppingItem[]) => xs.reduce((t, i) => t + (i.shelfCents ?? 0), 0)

  return {
    recipeId: recipe.id,
    recipeTitle: recipe.title,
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
