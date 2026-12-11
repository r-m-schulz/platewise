import { describe, expect, it } from 'vitest'
import { DEMO_DATASET as ds } from '../../data'
import { ingredientAvailability, recipeAvailability } from '../availability'
import { DEFAULT_PREFS } from '../defaults'
import { evaluateRecipe, recommend } from '../recommend'
import { applyScenarios } from '../scenarios'
import { buildShoppingList, tillSummary } from '../shopping'
import { DEFAULT_STATE, loadState, saveState, STORAGE_KEY } from '../storage'
import type { Preferences } from '../types'

/**
 * Store-availability cases TC-16 … TC-20 (evidence/C-test-matrix.md, section 2a).
 * Expected values were written into the matrix before these tests were run.
 */

const prefs = (p: Partial<Preferences>): Preferences => ({
  goal: 'any',
  maxBudget: 5,
  servings: 2,
  maxPrep: null,
  storeId: 'fernlea',
  onlyAvailable: false,
  ...p,
})
const ids = (xs: { recipe: { id: string } }[]) => xs.map((x) => x.recipe.id).sort()
const recipe = (id: string) => {
  const r = ds.recipes.find((x) => x.id === id)
  if (!r) throw new Error(`missing recipe ${id}`)
  return r
}
const fernlea = ds.stores.fernlea
const tidewell = ds.stores.tidewell

describe('TC-16 ingredient availability statuses', () => {
  it('fajita wraps at Fernlea: 7 available, 1 unknown (fajita seasoning, listed without status)', () => {
    const a = recipeAvailability(recipe('chicken-fajita-wraps'), ds, fernlea)
    expect(a).toMatchObject({ total: 8, available: 7, unknown: 1, unavailable: 0 })
    const unknown = a.items.filter((i) => i.status === 'unknown')
    expect(unknown.map((i) => i.ingredientId)).toEqual(['fajita-seasoning'])
    expect(unknown[0].reason).toMatch(/Listed, but no availability recorded/)
  })
  it('tofu at Fernlea is unknown because there is no catalogue record', () => {
    const a = ingredientAvailability(fernlea, ds.ingredients.tofu)
    expect(a.status).toBe('unknown')
    expect(a.product).toBeNull()
    expect(a.reason).toMatch(/No record/)
  })
  it('prawns at Fernlea are unavailable (out of stock)', () => {
    const a = ingredientAvailability(fernlea, ds.ingredients.prawns)
    expect(a.status).toBe('unavailable')
    expect(a.reason).toMatch(/Out of stock/)
  })
  it('salmon at Tidewell is unavailable (not sold there)', () => {
    const a = ingredientAvailability(tidewell, ds.ingredients.salmon)
    expect(a.status).toBe('unavailable')
    expect(a.reason).toMatch(/Not sold at Tidewell Express/)
  })
})

describe('TC-17 unknown is never treated as available', () => {
  const r = recipe('chicken-fajita-wraps')
  it('is not reported as fully available', () => {
    expect(recipeAvailability(r, ds, fernlea).allAvailable).toBe(false)
  })
  it('(a) filter off: a match that shows 1 item to check', () => {
    const ev = evaluateRecipe(r, prefs({}), ds)
    expect(ev.status).toBe('match')
    expect(ev.availability?.unknown).toBe(1)
  })
  it('(b) filter on: held back (not matched, not excluded), reason names fajita seasoning', () => {
    const ev = evaluateRecipe(r, prefs({ onlyAvailable: true }), ds)
    expect(ev.status).toBe('held-back')
    expect(ev.excludedBy).toEqual([])
    expect(ev.heldBackReasons.join(' ')).toMatch(/fajita seasoning/i)
  })
})

describe('TC-18 the store changes the recommendations', () => {
  it('(a) default first-visit preferences show all 15 recipes', () => {
    expect(DEFAULT_PREFS.storeId).toBe('fernlea')
    expect(recommend(DEFAULT_PREFS, ds).matches).toHaveLength(15)
  })
  it('(b) Fernlea, only fully in stock: 11 matches, 3 held back, prawn rice excluded', () => {
    const r = recommend(prefs({ onlyAvailable: true }), ds)
    expect(r.matches).toHaveLength(11)
    expect(ids(r.heldBack)).toEqual(['black-bean-burrito-bowl', 'chicken-fajita-wraps', 'tofu-noodle-stir-fry'])
    expect(ids(r.excluded)).toEqual(['prawn-pea-fried-rice'])
    expect(r.excluded[0].excludedBy).toContain('store')
  })
  it('(c) Tidewell, only fully in stock: 5 matches, 3 held back, 7 excluded by store', () => {
    const r = recommend(prefs({ storeId: 'tidewell', onlyAvailable: true }), ds)
    expect(ids(r.matches)).toEqual(
      ['black-bean-burrito-bowl', 'protein-overnight-oats', 'soy-ginger-chicken-bowl', 'tofu-noodle-stir-fry', 'turkey-chilli'],
    )
    expect(ids(r.heldBack)).toEqual(['beef-bolognese', 'chicken-fajita-wraps', 'feta-shakshuka'])
    expect(ids(r.excluded)).toEqual(
      [
        'chickpea-halloumi-traybake', 'cottage-cheese-omelette', 'lentil-spinach-dal', 'mushroom-pea-risotto',
        'prawn-pea-fried-rice', 'salmon-potatoes-beans', 'tuna-bean-pasta-salad',
      ],
    )
    for (const ev of r.excluded) expect(ev.excludedBy).toContain('store')
  })
})

describe('TC-19 store-specific shopping list and cost', () => {
  const tw = buildShoppingList(recipe('soy-ginger-chicken-bowl'), 4, ds, 'tidewell')
  it('names the Tidewell chicken product: 2 × 300 g, €6.58', () => {
    const chicken = tw.items.find((i) => i.ingredientId === 'chicken-breast')!
    expect(chicken.productName).toBe('Tidewell Everyday chicken breast fillets')
    expect(chicken.packsToBuy).toBe(2)
    expect(chicken.packSize).toBe(300)
    expect(chicken.shelfCents).toBe(658)
  })
  it('Tidewell till: €10.62 without staples, €15.80 with', () => {
    expect(tw.storeName).toBe('Tidewell Express')
    expect(tillSummary(tw, false).tillCents).toBe(1062)
    expect(tillSummary(tw, true).tillCents).toBe(1580)
  })
  it('Fernlea till without staples: €16.38', () => {
    const fl = buildShoppingList(recipe('soy-ginger-chicken-bowl'), 4, ds, 'fernlea')
    expect(tillSummary(fl, false).tillCents).toBe(1638)
  })
  it('omelette per serving: €1.92 at Tidewell vs €2.18 at Fernlea', () => {
    const om = recipe('cottage-cheese-omelette')
    expect(evaluateRecipe(om, prefs({ storeId: 'tidewell' }), ds).cost.perServingCents).toBe(192)
    expect(evaluateRecipe(om, prefs({ storeId: 'fernlea' }), ds).cost.perServingCents).toBe(218)
  })
  it('store-fit points: chicken bowl at Fernlea 15/15; omelette at Tidewell 12/15', () => {
    const pts = (id: string, storeId: string) =>
      evaluateRecipe(recipe(id), prefs({ storeId }), ds).score.parts.find((p) => p.id === 'store')!
    expect(pts('soy-ginger-chicken-bowl', 'fernlea')).toMatchObject({ points: 15, max: 15 })
    expect(pts('cottage-cheese-omelette', 'tidewell')).toMatchObject({ points: 12, max: 15 })
  })
})

describe('TC-20 saved preferences', () => {
  const memory = () => {
    const m = new Map<string, string>()
    return {
      getItem: (k: string) => m.get(k) ?? null,
      setItem: (k: string, v: string) => void m.set(k, v),
      removeItem: (k: string) => void m.delete(k),
    }
  }
  it('round-trips preferences, store, list and ticks', () => {
    const s = memory()
    const state = {
      prefs: prefs({ goal: 'vegetarian' as const, maxBudget: 3.5, servings: 3, maxPrep: 30, storeId: 'tidewell', onlyAvailable: true }),
      list: { recipeId: 'feta-shakshuka', servings: 3 },
      collected: ['eggs', 'feta'],
      includeStaples: true,
      showHeldBack: false,
    }
    expect(saveState(s, state)).toBe(true)
    expect(loadState(s, ds)).toEqual(state)
  })
  it('falls back to defaults on corrupted or invalid data, field by field', () => {
    const s = memory()
    s.setItem(STORAGE_KEY, '{not json')
    expect(loadState(s, ds)).toEqual(DEFAULT_STATE)
    s.setItem(
      STORAGE_KEY,
      JSON.stringify({
        prefs: { goal: 'keto', maxBudget: 99, servings: 2.5, maxPrep: 20, storeId: 'real-shop', onlyAvailable: 'yes' },
        list: { recipeId: 'no-such-recipe', servings: 2 },
        collected: ['eggs'],
      }),
    )
    const st = loadState(s, ds)
    expect(st.prefs).toEqual(DEFAULT_PREFS)
    expect(st.list).toBeNull()
    expect(st.collected).toEqual([])
  })
  it('works without storage (blocked browser storage)', () => {
    expect(loadState(null, ds)).toEqual(DEFAULT_STATE)
    expect(saveState(null, DEFAULT_STATE)).toBe(false)
  })
})

/** Supporting tests (not part of the TC matrix): data-gap simulations with a store selected. */
describe('data-gap simulations reach store products', () => {
  it('removing the salmon price makes the salmon cost partial at a store too', () => {
    const gapped = applyScenarios(ds, ['salmon-price'])
    const ev = evaluateRecipe(recipe('salmon-potatoes-beans'), prefs({ storeId: 'fernlea' }), gapped)
    expect(ev.cost.complete).toBe(false)
    expect(ev.cost.unpriced).toContain('Salmon fillets')
  })
  it('removing Fernlea’s eggs stock record turns eggs into "check in store", not in stock', () => {
    const gapped = applyScenarios(ds, ['fernlea-eggs-stock'])
    expect(ingredientAvailability(gapped.stores.fernlea, gapped.ingredients.eggs).status).toBe('unknown')
    expect(ingredientAvailability(ds.stores.fernlea, ds.ingredients.eggs).status).toBe('available')
  })
})
