/**
 * Core domain types for Platewise V1.
 *
 * Design note: every field that a recommendation depends on can be
 * explicitly missing (`null`). The engine treats `null` as "unknown",
 * never as "safe" or "zero". See src/lib/recommend.ts and src/lib/availability.ts.
 */

/** 'any' = no dietary filter (added in the pre-testing refinement for variety). */
export type DietGoal = 'any' | 'high-protein' | 'vegetarian' | 'gluten-free'

/** EU-style allergen identifiers used in the demo dataset (subset of the 14). */
export type Allergen =
  | 'gluten'
  | 'milk'
  | 'egg'
  | 'fish'
  | 'crustaceans'
  | 'soy'
  | 'peanuts'
  | 'nuts'
  | 'sesame'
  | 'celery'
  | 'mustard'
  | 'sulphites'

export type Unit = 'g' | 'ml' | 'piece'

export type Aisle =
  | 'meat-fish'
  | 'dairy-eggs'
  | 'produce'
  | 'frozen'
  | 'grains-pasta'
  | 'tins-jars'
  | 'bakery'
  | 'cupboard'

export interface AllergenDeclaration {
  /** Allergens the (demo) product information declares as ingredients. */
  contains: Allergen[]
  /** Precautionary "may contain" statements, e.g. oats and gluten. */
  mayContain: Allergen[]
}

export interface Pack {
  /** Pack size in the ingredient's unit (g, ml or pieces). */
  size: number
  /** Human-readable pack description, e.g. "500 g pack". */
  label: string
  /** Illustrative demo price in EUR for one pack. `null` = price missing. */
  price: number | null
}

export interface Ingredient {
  id: string
  name: string
  unit: Unit
  /** Singular / plural nouns for `piece` units, e.g. clove / cloves. */
  pieceName?: [singular: string, plural: string]
  aisle: Aisle
  pack: Pack
  /** `null` = allergen information missing in the dataset. */
  allergens: AllergenDeclaration | null
  /** `true` / `false`, or `null` when vegetarian status is not confirmed. */
  vegetarian: boolean | null
  /** Cupboard staples (oil, spices, stock) that most kitchens already hold. */
  staple?: boolean
  /** Free-text note explaining a deliberate data gap. */
  dataNote?: string
}

export interface RecipeIngredient {
  ingredientId: string
  /** Quantity for ONE serving, in the ingredient's unit. */
  perServing: number
  /** Preparation note shown next to the ingredient, e.g. "sliced". */
  note?: string
}

export interface Nutrition {
  kcal: number
  protein: number
  carbs: number
  fat: number
}

export type ArtLayer =
  | { kind: 'base'; color: string }
  | { kind: 'grain'; color: string }
  | { kind: 'chunks'; color: string; count?: number }
  | { kind: 'leaves'; color: string; count?: number }
  | { kind: 'rounds'; color: string; count?: number }
  | { kind: 'strips'; color: string; count?: number }
  | { kind: 'dots'; color: string; count?: number }

export interface Recipe {
  id: string
  title: string
  description: string
  /** Active preparation + cooking time in minutes. */
  prepMinutes: number
  /** Optional note on time, e.g. "plus overnight soaking". */
  timeNote?: string
  ingredients: RecipeIngredient[]
  /** Estimated nutrition PER SERVING. `null` = not yet entered. */
  nutrition: Nutrition | null
  steps: string[]
  /** Optional photo URL. The generated plate illustration is the fallback. */
  image?: string
  /** Background tint and plate layers for the generated illustration. */
  art: { tint: string; layers: ArtLayer[] }
  dataNote?: string
}

/**
 * Simulated stock status recorded in a demonstration store catalogue.
 * `unknown` = the product is listed but no availability was recorded.
 * An ingredient with NO catalogue record at all is also treated as unknown.
 */
export type StockStatus = 'in-stock' | 'out-of-stock' | 'not-stocked' | 'unknown'

export interface StoreProduct {
  ingredientId: string
  /** Product name as the (fictional) store lists it. `null` when not stocked. */
  name: string | null
  /** Store pack and illustrative price. `null` when the store does not sell it. */
  pack: Pack | null
  status: StockStatus
}

export interface Store {
  id: string
  name: string
  /** Fictional own-label brand used in product names. */
  brand: string
  format: string
  /** Fictional address in a fictional town. */
  address: string
  hours: string
  blurb: string
  /** Position on the schematic demo map (0–100 on each axis). */
  map: { x: number; y: number }
  /** Sample catalogue keyed by ingredient id. Missing key = no record. */
  products: Record<string, StoreProduct>
}

export interface Dataset {
  id: string
  label: string
  recipes: Recipe[]
  ingredients: Record<string, Ingredient>
  stores: Record<string, Store>
}

export interface Preferences {
  goal: DietGoal
  /** Maximum estimated recipe cost per serving, EUR. */
  maxBudget: number
  servings: number
  /** Maximum preparation time in minutes; `null` = any. */
  maxPrep: number | null
  /** Selected demonstration store; `null` = reference prices, no availability. */
  storeId: string | null
  /** Only match recipes whose every ingredient is confirmed in stock. */
  onlyAvailable: boolean
}
