import { describe, expect, it } from 'vitest'
import { parseHash, routeToHash } from '../router'

/** Supporting test: hash links, not part of the TC matrix. */
describe('hash router', () => {
  it('round-trips every route through plain hashes', () => {
    for (const r of [
      { name: 'plan' }, { name: 'store' }, { name: 'recipes' }, { name: 'list' }, { name: 'data' }, { name: 'settings' },
      { name: 'recipe', id: 'turkey-chilli' },
    ] as const) {
      const hash = routeToHash(r)
      expect(hash).not.toContain('/')
      expect(parseHash(hash)).toEqual(r)
    }
  })
  it('still accepts older #/path links and falls back to plan', () => {
    expect(parseHash('#/recipe/turkey-chilli')).toEqual({ name: 'recipe', id: 'turkey-chilli' })
    expect(parseHash('#/list')).toEqual({ name: 'list' })
    expect(parseHash('')).toEqual({ name: 'plan' })
    expect(parseHash('#unknown')).toEqual({ name: 'plan' })
  })
})
