import { describe, expect, it } from 'vitest'
import { DEMO_DATASET as ds } from '../../data'
import { allergenSummary, evaluateRecipe, recommend } from '../recommend'
import { applyScenarios } from '../scenarios'
import { buildShoppingList, collectedProgress, toggleCollected } from '../shopping'
import type { Preferences } from '../types'

/**
 * Automated checks for the predefined test matrix (evidence/C-test-matrix.md).
 * Each describe block is prefixed with its test-case ID.
 */

const prefs = (p: Partial<Preferences>): Preferences => ({
  goal: 'high-protein',
  maxBudget: 5,
  servings: 2,
  maxPrep: null,
  // TC-01 … TC-15 run in reference mode (no store); store cases are TC-16 onwards.
  storeId: null,
  onlyAvailable: false,
  ...p,
})
const ids = (xs: { recipe: { id: string } }[]) => xs.map((x) => x.recipe.id).sort()
const recipe = (id: string) => {
  const r = ds.recipes.find((x) => x.id === id)
  if (!r) throw new Error(`missing recipe ${id}`)
  return r
}
const item = (list: ReturnType<typeof buildShoppingList>, id: string) => {
  const i = list.items.find((x) => x.ingredientId === id)
  if (!i) throw new Error(`missing item ${id}`)
  return i
}

describe('TC-01 high-protein recommendations', () => {
  const r = recommend(prefs({ goal: 'high-protein', maxBudget: 5 }), ds)
  it('returns the 8 high-protein recipes', () => {
    expect(ids(r.matches)).toEqual(
      [
        'soy-ginger-chicken-bowl', 'protein-overnight-oats', 'turkey-chilli', 'tuna-bean-pasta-salad',
        'salmon-potatoes-beans', 'cottage-cheese-omelette', 'beef-bolognese', 'chicken-fajita-wraps',
      ].sort(),
    )
  })
  it('every match has ≥ 30 g protein and the High protein label', () => {
    for (const m of r.matches) {
      expect(m.recipe.nutrition!.protein).toBeGreaterThanOrEqual(30)
      expect(m.labels.map((l) => l.text)).toContain('High protein')
    }
  })
  it('holds back the recipe with missing nutrition instead of matching it', () => {
    expect(ids(r.heldBack)).toEqual(['prawn-pea-fried-rice'])
  })
  it('ranks matches by descending score', () => {
    const scores = r.matches.map((m) => m.score.total)
    expect(scores).toEqual([...scores].sort((a, b) => b - a))
  })
})

describe('TC-02 vegetarian recommendations', () => {
  const r = recommend(prefs({ goal: 'vegetarian', maxBudget: 5 }), ds)
  it('returns the 7 vegetarian recipes', () => {
    expect(ids(r.matches)).toEqual(
      [
        'protein-overnight-oats', 'lentil-spinach-dal', 'tofu-noodle-stir-fry', 'feta-shakshuka',
        'cottage-cheese-omelette', 'chickpea-halloumi-traybake', 'black-bean-burrito-bowl',
      ].sort(),
    )
  })
  it('no match contains a non-vegetarian or unconfirmed ingredient', () => {
    for (const m of r.matches) {
      for (const ri of m.recipe.ingredients) expect(ds.ingredients[ri.ingredientId].vegetarian).toBe(true)
    }
  })
  it('holds back the risotto because the hard cheese is unconfirmed', () => {
    expect(ids(r.heldBack)).toEqual(['mushroom-pea-risotto'])
    expect(r.heldBack[0].goal.reason).toMatch(/italian hard cheese/i)
  })
})

describe('TC-03 gluten-free filtering', () => {
  const r = recommend(prefs({ goal: 'gluten-free', maxBudget: 6 }), ds)
  it('returns only recipes with complete allergen data and no gluten', () => {
    expect(ids(r.matches)).toEqual(
      ['lentil-spinach-dal', 'salmon-potatoes-beans', 'cottage-cheese-omelette', 'chickpea-halloumi-traybake'].sort(),
    )
  })
  it('excludes "may contain gluten" oats and gluten-containing recipes', () => {
    const oats = r.excluded.find((e) => e.recipe.id === 'protein-overnight-oats')!
    expect(oats.excludedBy).toContain('goal')
    expect(oats.goal.reason).toMatch(/may contain gluten/i)
    for (const id of ['beef-bolognese', 'tuna-bean-pasta-salad', 'chicken-fajita-wraps', 'soy-ginger-chicken-bowl']) {
      expect(r.excluded.map((e) => e.recipe.id)).toContain(id)
    }
  })
  it('labels matches cautiously and never claims "safe"', () => {
    for (const m of r.matches) {
      const texts = m.labels.map((l) => l.text).join(' | ')
      expect(texts).toContain('No gluten ingredients listed')
      expect(texts.toLowerCase()).not.toContain('safe')
    }
  })
})

describe('TC-04 gluten-free uncertainty', () => {
  const r = recommend(prefs({ goal: 'gluten-free', maxBudget: 6 }), ds)
  it('holds back recipes with missing allergen data and names the ingredient', () => {
    expect(ids(r.heldBack)).toEqual(['black-bean-burrito-bowl', 'mushroom-pea-risotto', 'turkey-chilli'])
    const byId = Object.fromEntries(r.heldBack.map((e) => [e.recipe.id, e.goal]))
    expect(byId['turkey-chilli'].reason).toMatch(/stock cubes/i)
    expect(byId['mushroom-pea-risotto'].reason).toMatch(/stock cubes/i)
    expect(byId['black-bean-burrito-bowl'].reason).toMatch(/fajita seasoning/i)
    for (const g of Object.values(byId)) expect(g.status).toBe('unknown')
  })
  it('never lists held-back recipes among matches', () => {
    const matchIds = new Set(r.matches.map((m) => m.recipe.id))
    for (const h of r.heldBack) expect(matchIds.has(h.recipe.id)).toBe(false)
  })
})

describe('TC-05 low budget', () => {
  const r = recommend(prefs({ goal: 'high-protein', maxBudget: 2 }), ds)
  it('returns exactly the oats and turkey chilli', () => {
    expect(ids(r.matches)).toEqual(['protein-overnight-oats', 'turkey-chilli'])
  })
  it('every match costs ≤ €2.00 per serving', () => {
    for (const m of r.matches) expect(m.cost.perServingCents).toBeLessThanOrEqual(200)
  })
  it('excludes the omelette and tuna salad by budget', () => {
    for (const id of ['cottage-cheese-omelette', 'tuna-bean-pasta-salad']) {
      const e = r.excluded.find((x) => x.recipe.id === id)!
      expect(e.excludedBy).toEqual(['budget'])
    }
    expect(evaluateRecipe(recipe('cottage-cheese-omelette'), prefs({}), ds).cost.perServingCents).toBe(218)
    expect(evaluateRecipe(recipe('tuna-bean-pasta-salad'), prefs({}), ds).cost.perServingCents).toBe(220)
  })
})

describe('TC-06 higher budget and partial prices', () => {
  it('€3.00 gives 7 matches, €8.00 gives all 8', () => {
    const at3 = recommend(prefs({ maxBudget: 3 }), ds)
    expect(at3.matches).toHaveLength(7)
    expect(at3.excluded.find((e) => e.recipe.id === 'salmon-potatoes-beans')!.excludedBy).toEqual(['budget'])
    expect(recommend(prefs({ maxBudget: 8 }), ds).matches).toHaveLength(8)
  })
  it('labels the traybake as price-incomplete', () => {
    const e = evaluateRecipe(recipe('chickpea-halloumi-traybake'), prefs({ goal: 'gluten-free', maxBudget: 6 }), ds)
    expect(e.status).toBe('match')
    expect(e.cost.complete).toBe(false)
    expect(e.cost.unpriced).toEqual(['Harissa paste'])
    expect(e.cost.perServingCents).toBe(183)
    const texts = e.labels.map((l) => l.text)
    expect(texts).toContain('Price incomplete')
    expect(texts).toContain('Within budget (priced items)')
    expect(texts).not.toContain('Within your budget')
  })
})

describe('TC-07 multiple constraints', () => {
  const r = recommend(prefs({ goal: 'vegetarian', maxBudget: 2.5, maxPrep: 15 }), ds)
  it('returns exactly the oats and the omelette, both quick', () => {
    expect(ids(r.matches)).toEqual(['cottage-cheese-omelette', 'protein-overnight-oats'])
    for (const m of r.matches) expect(m.labels.map((l) => l.text)).toContain('Quick to prepare')
  })
})

describe('TC-08 serving calculation', () => {
  const list = buildShoppingList(recipe('cottage-cheese-omelette'), 3, ds)
  it('scales every quantity by the number of servings', () => {
    expect(item(list, 'eggs').needed).toBe(9)
    expect(item(list, 'cottage-cheese').needed).toBe(300)
    expect(item(list, 'spinach').needed).toBe(150)
    expect(item(list, 'cherry-tomatoes').needed).toBe(240)
    expect(item(list, 'olive-oil').needed).toBe(15)
  })
  it('recipe cost equals servings × per-serving cost', () => {
    expect(list.totals.recipeCostPerServingCents).toBe(218)
    expect(list.totals.recipeCostCents).toBe(654)
  })
  it('is consistent for every recipe and 1–6 servings', () => {
    for (const r of ds.recipes) {
      const one = evaluateRecipe(r, prefs({}), ds).cost.perServingCents
      for (let s = 1; s <= 6; s++) {
        expect(buildShoppingList(r, s, ds).totals.recipeCostCents).toBe(one * s)
      }
    }
  })
  it('rejects invalid serving numbers', () => {
    expect(() => buildShoppingList(recipe('cottage-cheese-omelette'), 0, ds)).toThrow()
    expect(() => buildShoppingList(recipe('cottage-cheese-omelette'), 1.5, ds)).toThrow()
  })
})

describe('TC-09 pack rounding', () => {
  const list = buildShoppingList(recipe('soy-ginger-chicken-bowl'), 4, ds)
  it('buys whole packs', () => {
    expect(item(list, 'chicken-breast')).toMatchObject({ needed: 600, packsToBuy: 2, shelfCents: 1098 })
    expect(item(list, 'broccoli')).toMatchObject({ needed: 480, packsToBuy: 2 })
    expect(item(list, 'basmati')).toMatchObject({ needed: 300, packsToBuy: 1 })
  })
  it('shelf cost exceeds recipe cost when packs are only partly used', () => {
    expect(list.totals.shelfCentsExStaples).toBeGreaterThan(list.totals.recipeCostCents)
  })
})

describe('TC-10 shopping-list totals', () => {
  const list = buildShoppingList(recipe('soy-ginger-chicken-bowl'), 4, ds)
  it('matches the hand-calculated totals', () => {
    expect(list.totals.recipeCostCents).toBe(996)
    expect(list.totals.shelfCentsExStaples).toBe(1638)
    expect(list.totals.shelfCentsAll).toBe(2216)
  })
  it('totals equal the sum of item lines', () => {
    const sum = (xs: typeof list.items) => xs.reduce((t, i) => t + (i.shelfCents ?? 0), 0)
    expect(list.totals.shelfCentsAll).toBe(sum(list.items))
    expect(list.totals.shelfCentsExStaples).toBe(sum(list.items.filter((i) => !i.staple)))
    expect(list.items.filter((i) => i.staple).map((i) => i.ingredientId).sort()).toEqual(['olive-oil', 'soy-sauce'])
  })
})

describe('TC-11 collecting items', () => {
  const list = buildShoppingList(recipe('cottage-cheese-omelette'), 1, ds)
  it('toggles collected state and progress', () => {
    let collected: Set<string> = new Set()
    expect(collectedProgress(list, collected)).toEqual({ done: 0, total: 5, complete: false })
    collected = toggleCollected(collected, 'eggs')
    expect(collectedProgress(list, collected).done).toBe(1)
    collected = toggleCollected(collected, 'eggs')
    expect(collectedProgress(list, collected).done).toBe(0)
  })
  it('reports completion when every item is collected', () => {
    const all = new Set(list.items.map((i) => i.ingredientId))
    expect(collectedProgress(list, all).complete).toBe(true)
  })
})

describe('TC-12 missing nutrition', () => {
  it('prawn fried rice is flagged, unlabelled and held back', () => {
    const e = evaluateRecipe(recipe('prawn-pea-fried-rice'), prefs({ goal: 'high-protein', maxBudget: 5 }), ds)
    expect(e.status).toBe('held-back')
    expect(e.goal.status).toBe('unknown')
    const texts = e.labels.map((l) => l.text)
    expect(texts).toContain('Nutrition missing')
    expect(texts).not.toContain('High protein')
  })
  it('simulated salmon nutrition gap moves salmon to held back', () => {
    const gap = applyScenarios(ds, ['salmon-nutrition'])
    const r = recommend(prefs({ goal: 'high-protein', maxBudget: 5 }), gap)
    expect(r.matches).toHaveLength(7)
    expect(ids(r.heldBack)).toContain('salmon-potatoes-beans')
    // the original dataset is untouched
    expect(ds.recipes.find((x) => x.id === 'salmon-potatoes-beans')!.nutrition).not.toBeNull()
  })
})

describe('TC-13 missing allergen information', () => {
  const gap = applyScenarios(ds, ['spinach-allergens'])
  const r = recommend(prefs({ goal: 'gluten-free', maxBudget: 6 }), gap)
  it('withdraws gluten-free matches that depend on spinach', () => {
    expect(ids(r.matches)).toEqual(['chickpea-halloumi-traybake', 'salmon-potatoes-beans'])
    expect(ids(r.heldBack)).toEqual(
      expect.arrayContaining(['cottage-cheese-omelette', 'lentil-spinach-dal']),
    )
  })
  it('reports spinach as missing information, not as allergen-free', () => {
    const s = allergenSummary(recipe('cottage-cheese-omelette'), gap)
    expect(s.missingFor).toEqual(['Baby spinach'])
    const omelette = r.heldBack.find((e) => e.recipe.id === 'cottage-cheese-omelette')!
    expect(omelette.labels.map((l) => l.text)).toContain('Allergen info incomplete')
    expect(omelette.labels.map((l) => l.text)).not.toContain('No gluten ingredients listed')
  })
})

describe('TC-14 no-match situation', () => {
  const p = prefs({ goal: 'gluten-free', maxBudget: 1.5, maxPrep: 15 })
  const r = recommend(p, ds)
  it('returns no matches', () => {
    expect(r.matches).toHaveLength(0)
  })
  it('offers suggestions with correct result counts', () => {
    const byId = Object.fromEntries(r.suggestions.map((s) => [s.id, s]))
    expect(byId.budget).toMatchObject({ patch: { maxBudget: 2.5 }, resultCount: 1 })
    expect(byId.time).toMatchObject({ patch: { maxPrep: null }, resultCount: 1 })
    expect(byId['goal-high-protein'].resultCount).toBe(1)
    expect(byId['goal-vegetarian'].resultCount).toBe(1)
    // Re-specified in round 2 (before re-run): the new 'No preference' goal adds one suggestion.
    expect(byId['goal-any']).toMatchObject({ label: 'Remove the dietary goal', resultCount: 1 })
  })
  it('applying each suggestion produces the promised number of matches', () => {
    for (const s of r.suggestions) {
      expect(recommend({ ...p, ...s.patch }, ds).matches).toHaveLength(s.resultCount)
    }
  })
})
