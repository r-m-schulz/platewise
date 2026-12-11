import { DEFAULT_STORE_ID } from '../data/stores'
import type { Preferences } from './types'

/**
 * First-visit defaults. Refined before user testing: V1 started on
 * "high protein, €3.00", which hid half the collection. These defaults show
 * the whole demo collection so first-time users can see the variety, and
 * select the first demonstration store so availability is visible at once.
 */
export const DEFAULT_PREFS: Preferences = {
  goal: 'any',
  maxBudget: 4,
  servings: 2,
  maxPrep: null,
  storeId: DEFAULT_STORE_ID,
  onlyAvailable: false,
}
