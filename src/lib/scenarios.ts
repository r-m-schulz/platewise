import type { Dataset } from './types'

/**
 * Data-gap simulations for the "Data" screen.
 *
 * Each scenario removes one piece of information from a COPY of the dataset,
 * so users (and tests) can watch how recommendations react when data that a
 * decision depends on is missing. The original dataset is never mutated.
 */
export interface GapScenario {
  id: string
  title: string
  detail: string
  apply: (ds: Dataset) => Dataset
}

function patchIngredient(ds: Dataset, id: string, patch: Partial<Dataset['ingredients'][string]>): Dataset {
  const current = ds.ingredients[id]
  if (!current) return ds
  return { ...ds, ingredients: { ...ds.ingredients, [id]: { ...current, ...patch } } }
}

function patchRecipe(ds: Dataset, id: string, patch: Partial<Dataset['recipes'][number]>): Dataset {
  return { ...ds, recipes: ds.recipes.map((r) => (r.id === id ? { ...r, ...patch } : r)) }
}

function patchStoreProduct(
  ds: Dataset,
  storeId: string,
  ingredientId: string,
  patch: (p: Dataset['stores'][string]['products'][string]) => Dataset['stores'][string]['products'][string],
): Dataset {
  const store = ds.stores[storeId]
  const product = store?.products[ingredientId]
  if (!store || !product) return ds
  return {
    ...ds,
    stores: { ...ds.stores, [storeId]: { ...store, products: { ...store.products, [ingredientId]: patch(product) } } },
  }
}

/** Removes a price everywhere it is held: the reference pack and every store's product. */
function removePrice(ds: Dataset, ingredientId: string, note: string): Dataset {
  let out = patchIngredient(ds, ingredientId, {
    pack: { ...ds.ingredients[ingredientId].pack, price: null },
    dataNote: note,
  })
  for (const storeId of Object.keys(out.stores)) {
    out = patchStoreProduct(out, storeId, ingredientId, (p) => (p.pack ? { ...p, pack: { ...p.pack, price: null } } : p))
  }
  return out
}

export const GAP_SCENARIOS: GapScenario[] = [
  {
    id: 'spinach-allergens',
    title: 'Remove allergen data for baby spinach',
    detail: 'Affects the omelette, dal and tuna salad. Gluten-free claims depending on it are withdrawn.',
    apply: (ds) => patchIngredient(ds, 'spinach', {
      allergens: null,
      dataNote: 'Allergen data removed by a data-gap simulation.',
    }),
  },
  {
    id: 'salmon-nutrition',
    title: 'Remove nutrition data for the lemon salmon recipe',
    detail: 'Protein can no longer be confirmed, so it cannot be recommended as high protein.',
    apply: (ds) => patchRecipe(ds, 'salmon-potatoes-beans', {
      nutrition: null,
      dataNote: 'Nutrition removed by a data-gap simulation.',
    }),
  },
  {
    id: 'salmon-price',
    title: 'Remove the price of salmon fillets',
    detail: 'The recipe cost becomes partial and is labelled as incomplete.',
    apply: (ds) => removePrice(ds, 'salmon', 'Price removed by a data-gap simulation.'),
  },
  {
    id: 'feta-vegetarian',
    title: 'Mark feta’s vegetarian status as unknown',
    detail: 'Shakshuka can no longer be confirmed as vegetarian.',
    apply: (ds) => patchIngredient(ds, 'feta', {
      vegetarian: null,
      dataNote: 'Vegetarian status removed by a data-gap simulation (rennet source unknown).',
    }),
  },
  {
    id: 'fernlea-eggs-stock',
    title: 'Remove Fernlea Market’s stock record for eggs',
    detail: 'Eggs become “check in store” at Fernlea, never assumed to be in stock.',
    apply: (ds) => patchStoreProduct(ds, 'fernlea', 'eggs', (p) => ({ ...p, status: 'unknown' })),
  },
]

export function applyScenarios(ds: Dataset, activeIds: readonly string[]): Dataset {
  return GAP_SCENARIOS.filter((s) => activeIds.includes(s.id)).reduce((acc, s) => s.apply(acc), ds)
}
