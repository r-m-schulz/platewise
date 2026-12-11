import type { Ingredient, Pack, StockStatus, Store, StoreProduct } from '../lib/types'
import { ingredients } from './ingredients'

/**
 * TWO FICTIONAL DEMONSTRATION STORES
 *
 * Store names, brands, addresses, the town ("Brindle Bay"), map positions,
 * product names, prices and stock statuses are all invented for this
 * prototype. They do not describe any real retailer, location or inventory,
 * and nothing here is updated in real time.
 *
 * Each catalogue is generated from the reference ingredient list, then
 * adjusted with deliberate differences (pack sizes, prices, out-of-stock and
 * not-stocked items, and missing records) so the two stores behave differently.
 */

type Override = {
  status?: StockStatus
  pack?: Pack | null
  /** `false` = remove the record entirely (no information about this product). */
  record?: false
}

function buildCatalogue(
  brand: string,
  priceFor: (ing: Ingredient) => number | null,
  overrides: Record<string, Override>,
): Record<string, StoreProduct> {
  const out: Record<string, StoreProduct> = {}
  for (const ing of Object.values(ingredients)) {
    const o = overrides[ing.id] ?? {}
    if (o.record === false) continue
    const status = o.status ?? 'in-stock'
    if (status === 'not-stocked') {
      out[ing.id] = { ingredientId: ing.id, name: null, pack: null, status }
      continue
    }
    const name = `${brand} ${ing.name.charAt(0).toLowerCase()}${ing.name.slice(1)}`
    const pack = o.pack !== undefined ? o.pack : { ...ing.pack, price: priceFor(ing) }
    out[ing.id] = { ingredientId: ing.id, name, pack, status }
  }
  return out
}

/** Tidewell is a discount format: roughly 10% below reference, ending in 9. */
const discounted = (ing: Ingredient) =>
  ing.pack.price === null ? null : Math.max(0.25, Math.round(ing.pack.price * 0.9 * 10) / 10 - 0.01)

export const stores: Record<string, Store> = {
  fernlea: {
    id: 'fernlea',
    name: 'Fernlea Market',
    brand: 'Fernlea Kitchen',
    format: 'Large supermarket',
    address: '14 Orchard Row, Brindle Bay',
    hours: '8:00–22:00 every day',
    blurb: 'Wide range, standard prices.',
    map: { x: 24, y: 30 },
    products: buildCatalogue('Fernlea Kitchen', (ing) => ing.pack.price, {
      prawns: { status: 'out-of-stock' },
      'fajita-seasoning': { status: 'unknown' },
      tofu: { record: false },
    }),
  },
  tidewell: {
    id: 'tidewell',
    name: 'Tidewell Express',
    brand: 'Tidewell Everyday',
    format: 'Compact discount store',
    address: '3 Harbour Lane, Brindle Bay',
    hours: '7:00–23:00 every day',
    blurb: 'Lower prices, smaller range.',
    map: { x: 76, y: 64 },
    products: buildCatalogue('Tidewell Everyday', discounted, {
      'chicken-breast': { pack: { size: 300, label: '300 g pack', price: 3.29 } },
      basmati: { pack: { size: 500, label: '500 g bag', price: 0.99 } },
      eggs: { pack: { size: 12, label: 'box of 12', price: 3.49 } },
      salmon: { status: 'not-stocked' },
      halloumi: { status: 'not-stocked' },
      arborio: { status: 'not-stocked' },
      prawns: { status: 'not-stocked' },
      spinach: { status: 'out-of-stock' },
      peppers: { status: 'unknown' },
      harissa: { record: false },
      parmesan: { record: false },
    }),
  },
}

export const STORE_IDS = Object.keys(stores)
export const DEFAULT_STORE_ID = 'fernlea'

/** Illustrative "campus" starting point on the demo map: not a real location. */
export const DEMO_ORIGIN = { x: 50, y: 50 }
