/**
 * Scripted browser check (Auto-UI tests TC-11 and TC-15, plus an end-to-end flow).
 *
 * Usage:
 *   npm run build && npx vite preview --port 4173   (in one terminal)
 *   node scripts/ui-check.mjs [baseUrl] [screenshotDir]
 *
 * Requires Playwright with a Chromium browser (not a project dependency:
 * install with `npm i -D playwright && npx playwright install chromium`).
 */
import { createRequire } from 'node:module'
import { mkdirSync } from 'node:fs'

const require = createRequire(import.meta.url)
let chromium
try {
  ;({ chromium } = require('playwright'))
} catch {
  console.error('Playwright is not installed. See the header of this file.')
  process.exit(2)
}

const BASE = process.argv[2] ?? 'http://localhost:4173/'
const SHOTS = process.argv[3] ?? 'evidence/screenshots'
mkdirSync(SHOTS, { recursive: true })

const results = []
const check = (id, name, ok, detail = '') => {
  results.push({ id, name, ok, detail })
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${id}  ${name}${detail ? `  (${detail})` : ''}`)
}

const browser = await chromium.launch()
const errors = []

async function page(width, height) {
  const p = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 2 })
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  return p
}
// isVisible() does not wait; this waits up to 3 s for the element to appear.
const visible = (locator) => locator.first().waitFor({ state: 'visible', timeout: 3000 }).then(() => true, () => false)

const shot = async (p, name, fullPage = false) => {
  await p.waitForTimeout(600) // let the screen's fade-in finish
  await p.screenshot({ path: `${SHOTS}/${name}.png`, fullPage })
}

// ── Mobile end-to-end flow (390 × 844) ─────────────────────────────────────
{
  const p = await page(390, 844)

  // TC-15a: empty shopping list before any recipe is chosen
  await p.goto(`${BASE}#list`)
  const empty = p.getByTestId('list-empty')
  check('TC-15a', 'List tab shows empty state before a recipe is chosen',
    (await visible(empty)) && (await visible(p.getByRole('button', { name: 'Browse recipes' }))))
  await shot(p, 'mobile-05-list-empty')

  // Preferences
  await p.goto(`${BASE}#plan`)
  await shot(p, 'mobile-01-preferences')
  await p.getByRole('radio', { name: /Vegetarian/ }).click()
  await p.getByRole('button', { name: '€3', exact: true }).click()
  const cta = p.getByRole('button', { name: /Show \d+ recipes?/ })
  const ctaText = await cta.textContent()
  check('E2E-1', 'Preferences CTA shows live match count', /Show \d+ recipe/.test(ctaText ?? ''), ctaText?.trim())
  await cta.click()

  // Discover
  await p.waitForURL(/#recipes/)
  const listHeading = p.getByRole('heading', { level: 1, name: /recipes? for you/ })
  const ok2 = await visible(listHeading)
  check('E2E-2', 'Recipes screen lists matches for chosen preferences', ok2, ok2 ? (await listHeading.textContent())?.trim() : '')
  await shot(p, 'mobile-02-recipes')
  await shot(p, 'mobile-02-recipes-full', true)
  const heldBackVisible = await visible(p.getByRole('heading', { name: /Held back/ }))
  check('E2E-3', 'Held-back section visible for vegetarian (risotto, unconfirmed cheese)', heldBackVisible)

  // Recipe detail
  await p.getByRole('button', { name: /Spinach & cottage cheese omelette/ }).first().click()
  await p.waitForURL(/#recipe-/)
  await shot(p, 'mobile-03-recipe-detail')
  await shot(p, 'mobile-03-recipe-detail-full', true)
  await p.getByRole('button', { name: 'Increase servings' }).click()
  const eggs = await p.getByText('9 eggs').count()
  check('E2E-4', 'Changing servings to 3 rescales ingredients (9 eggs)', eggs > 0)
  await p.getByRole('button', { name: /Create shopping list for 3/ }).click()

  // Shopping list — TC-11
  await p.waitForURL(/#list/)
  const progress = p.getByTestId('list-progress')
  const before = (await progress.textContent())?.trim()
  await p.getByRole('checkbox', { name: /Free-range eggs/ }).check({ force: true })
  const after = (await progress.textContent())?.trim()
  await p.getByRole('checkbox', { name: /Free-range eggs/ }).uncheck({ force: true })
  const again = (await progress.textContent())?.trim()
  check('TC-11', 'Ticking an item updates progress 0 → 1 → 0', before === '0 of 5 collected' && after === '1 of 5 collected' && again === '0 of 5 collected', `${before} / ${after} / ${again}`)
  const recipeTotal = (await p.getByTestId('recipe-total').textContent())?.trim()
  check('E2E-5', 'Recipe cost for 3 omelettes shown as €6.54', recipeTotal === '€6.54', recipeTotal)
  await p.getByRole('checkbox', { name: /Cottage cheese/ }).check({ force: true })
  await shot(p, 'mobile-04-list')
  await shot(p, 'mobile-04-list-full', true)

  // Data screen — TC-15b and simulation
  await p.goto(`${BASE}#data`)
  await shot(p, 'mobile-06-data')
  await p.getByRole('switch', { name: /Show held-back recipes/ }).uncheck({ force: true })
  await p.goto(`${BASE}#recipes`)
  const hidden = (await p.getByRole('heading', { name: /Held back/ }).count()) === 0
  check('TC-15b', 'Hiding held-back recipes removes the section', hidden)

  // No-match state
  await p.goto(`${BASE}#plan`)
  await p.getByRole('radio', { name: /Gluten-free/ }).click()
  await p.getByLabel('Maximum budget per serving in euros').fill('1.5')
  await p.getByRole('radio', { name: '15 min' }).click()
  await p.getByRole('button', { name: 'See options' }).click()
  await p.waitForURL(/#recipes/)
  const suggestion = p.getByRole('button', { name: /Raise budget to €2.50/ })
  check('E2E-6', 'No-match state offers a budget suggestion', await visible(suggestion))
  await shot(p, 'mobile-07-no-match')
  await suggestion.click()
  check('E2E-7', 'Applying the suggestion returns 1 recipe',
    await visible(p.getByRole('heading', { level: 1, name: '1 recipe for you', exact: true })))
  await p.close()
}

// ── Desktop layout (1280 × 860) ────────────────────────────────────────────
{
  const p = await page(1280, 860)
  await p.goto(`${BASE}#recipes`)
  await shot(p, 'desktop-01-recipes')
  await p.goto(`${BASE}#recipe-turkey-chilli`)
  await shot(p, 'desktop-02-recipe-detail')
  await p.goto(`${BASE}#plan`)
  await shot(p, 'desktop-03-preferences')
  const bottomNavHidden = !(await p.locator('nav.fixed').isVisible())
  check('E2E-8', 'Desktop uses top navigation (bottom bar hidden)', bottomNavHidden)
  await p.close()
}

await browser.close()
check('E2E-9', 'No console or page errors during the run', errors.length === 0, errors.join(' | '))
const failed = results.filter((r) => !r.ok).length
console.log(`\n${results.length - failed} passed, ${failed} failed`)
process.exit(failed ? 1 : 0)
