import type { Allergen, Unit } from './types'

const eur = new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR' })

export const formatCents = (cents: number) => eur.format(cents / 100)
export const formatEuro = (euros: number) => eur.format(euros)

const FRACTIONS: Record<number, string> = { 0.25: '¼', 0.5: '½', 0.75: '¾' }

/** 1.5 → "1½", 0.25 → "¼", 2 → "2". Rounds to the nearest quarter. */
export function formatPieces(n: number): string {
  const q = Math.round(n * 4) / 4
  const whole = Math.floor(q)
  const frac = FRACTIONS[q - whole] ?? ''
  if (whole === 0 && frac) return frac
  return `${whole}${frac}`
}

/** Human-friendly quantity for a total amount in g / ml / pieces. */
export function formatQuantity(amount: number, unit: Unit, pieceName?: [string, string]): string {
  if (unit === 'piece') {
    const text = formatPieces(amount)
    const [one, many] = pieceName ?? ['', '']
    const noun = amount > 1 ? many : one
    return noun ? `${text} ${noun}` : text
  }
  if (amount >= 1000) {
    const big = Math.round(amount / 10) / 100
    return `${big.toString()} ${unit === 'g' ? 'kg' : 'l'}`
  }
  let rounded: number
  if (amount < 20) rounded = Math.round(amount * 2) / 2
  else if (amount < 100) rounded = Math.round(amount)
  else rounded = Math.round(amount / 5) * 5
  return `${rounded} ${unit}`
}

export const ALLERGEN_LABELS: Record<Allergen, string> = {
  gluten: 'Gluten',
  milk: 'Milk',
  egg: 'Egg',
  fish: 'Fish',
  crustaceans: 'Crustaceans',
  soy: 'Soya',
  peanuts: 'Peanuts',
  nuts: 'Tree nuts',
  sesame: 'Sesame',
  celery: 'Celery',
  mustard: 'Mustard',
  sulphites: 'Sulphites',
}
