import { describe, expect, it } from 'vitest'
import { DEMO_DATASET as ds } from '../../data'
import { formatPieces, formatQuantity } from '../format'

/** Dataset integrity checks — supporting tests, not part of the TC matrix. */
describe('dataset integrity', () => {
  it('contains 15 recipes with unique ids', () => {
    expect(ds.recipes).toHaveLength(15)
    expect(new Set(ds.recipes.map((r) => r.id)).size).toBe(15)
  })
  it('every recipe ingredient exists in the catalogue', () => {
    for (const r of ds.recipes) for (const i of r.ingredients) expect(ds.ingredients[i.ingredientId], `${r.id}:${i.ingredientId}`).toBeDefined()
  })
  it('every quantity and pack size is positive', () => {
    for (const r of ds.recipes) for (const i of r.ingredients) expect(i.perServing).toBeGreaterThan(0)
    for (const i of Object.values(ds.ingredients)) expect(i.pack.size).toBeGreaterThan(0)
  })
  it('includes intentionally incomplete records of each kind', () => {
    const ings = Object.values(ds.ingredients)
    expect(ings.some((i) => i.allergens === null)).toBe(true)
    expect(ings.some((i) => i.vegetarian === null)).toBe(true)
    expect(ings.some((i) => i.pack.price === null)).toBe(true)
    expect(ds.recipes.some((r) => r.nutrition === null)).toBe(true)
  })
  it('every incomplete record carries an explanatory data note', () => {
    for (const i of Object.values(ds.ingredients)) {
      if (i.allergens === null || i.vegetarian === null || i.pack.price === null) expect(i.dataNote).toBeTruthy()
    }
    for (const r of ds.recipes) if (r.nutrition === null) expect(r.dataNote).toBeTruthy()
  })
})

describe('quantity formatting', () => {
  it('formats fractions and units', () => {
    expect(formatPieces(0.25)).toBe('¼')
    expect(formatPieces(1.5)).toBe('1½')
    expect(formatQuantity(1, 'piece', ['clove', 'cloves'])).toBe('1 clove')
    expect(formatQuantity(9, 'piece', ['egg', 'eggs'])).toBe('9 eggs')
    expect(formatQuantity(0.75, 'piece', ['cube', 'cubes'])).toBe('¾ cube')
    expect(formatQuantity(7.5, 'g')).toBe('7.5 g')
    expect(formatQuantity(1250, 'g')).toBe('1.25 kg')
    expect(formatQuantity(487, 'g')).toBe('485 g')
  })
})

/** Supporting test: every demo recipe has a hand-composed dish illustration. */
describe('dish illustrations', () => {
  it('covers every recipe in the dataset', async () => {
    const { DISHES } = await import('../../components/dishes/dishes')
    const { DEMO_DATASET } = await import('../../data')
    expect(DEMO_DATASET.recipes.filter((r) => !DISHES[r.id]).map((r) => r.id)).toEqual([])
  })
})
