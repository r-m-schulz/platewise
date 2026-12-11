import type { Dataset } from '../lib/types'
import { ingredients } from './ingredients'
import { recipes } from './recipes'
import { stores } from './stores'

export const DEMO_DATASET: Dataset = {
  id: 'platewise-demo-v1',
  label: 'Platewise demonstration dataset v1',
  recipes,
  ingredients,
  stores,
}
