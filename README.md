# Platewise

**Recipes that fit your goal and your budget, with the shopping list done for you.**

Platewise is a mobile-first web prototype built for a university Digital
Entrepreneurship & AI assignment. You choose a dietary goal and a budget per
serving and choose one of two fictional demo stores. It ranks recipes from a
small demonstration dataset with transparent rules, using that store's
simulated products, prices and stock. It then turns your pick into a shopping
list scaled to your servings.

> **Prototype notice.** All prices, pack sizes and nutrition figures are
> illustrative estimates in a demonstration dataset. The two stores ("Fernlea
> Market" and "Tidewell Express" in the fictional town of Brindle Bay), their
> locations, products and stock levels are invented and simulated. Nothing is
> live retailer data and no GPS is used. Platewise is not affiliated with any retailer and does not
> provide medical or dietary advice. It cannot confirm that a recipe is
> suitable for coeliac disease or a food allergy.

## What it does

| Screen | What you can do |
|---|---|
| **Plan** | See and change your store. Pick no preference, high protein, vegetarian or gluten-free; set budget per serving (€1.50–€8.00), servings (1–6), an optional time limit and an optional "only recipes fully in stock" filter. The button shows how many recipes match. |
| **Store** | A schematic map of the fictional town with two demo stores, each showing its address, hours, illustrative distance, catalogue stock counts and how many recipes are fully in stock there. |
| **Recipes** | Ranked matches with cost at your store, availability ("All 5 ingredients in stock", "9 of 10 in stock, 1 to check"), time, protein and kcal, plus labels such as "Within your budget" and "Quick to prepare". A *Held back* section lists recipes whose fit can't be confirmed because data is missing. When nothing matches, the app suggests changes and says how many recipes each would bring back. |
| **Recipe** | Estimates tagged *Estimate / Partial / Missing*, "Why it's recommended" with a score breakdown, a store panel with a comparison against the other store, scaled ingredients each marked *In stock / Check in store / Unavailable*, allergen summary and method. |
| **List** | The store's demo products, grouped by shop area, with packs to buy, prices and availability. A **Before you go** panel lists items to check and items unavailable at the store. Tick-off checkboxes and progress. Separate costs: **At the till** (whole packs of items confirmed in stock), items to check, and **Recipe cost** (servings × cost per serving). |
| **Demo Data & Testing** (Settings, via the gear icon) | What the dataset contains, how the rules work, and switches that **simulate missing data** so you can watch recommendations change, store data facts, and a button to clear saved settings. |

## How recommendations work (no AI at runtime)

Version 1 uses deterministic rules in [`src/lib/recommend.ts`](src/lib/recommend.ts):

1. **Goal check**, giving pass / fail / *unknown*:
   - High protein: at least 30 g estimated protein per serving.
   - Vegetarian: every ingredient marked vegetarian.
   - Gluten-free: no gluten and no "may contain gluten" in any ingredient, **and** allergen data present for every ingredient.
2. **Budget and time**: estimated recipe cost per serving at the selected store (in whole cents) ≤ budget; time ≤ limit. Store prices fall back to the reference estimate when the store has none.
3. **Store availability** ([`src/lib/availability.ts`](src/lib/availability.ts)): only an explicit "in stock" record counts as available. A listed product without a status, or no record, is *unknown* ("check in store"). With "only fully in stock" on, an unavailable item excludes the recipe, and an unknown item holds it back.
4. **Status**: any fail → excluded; goal or (with the filter) stock *unknown* → **held back** (never a match); otherwise a match.
5. **Score out of 100** for ranking: goal fit 35, budget fit 25, time fit 15, share of ingredients confirmed in stock 15, data completeness 10.

**Missing data is never treated as safe.** A `null` allergen declaration,
vegetarian flag, price or nutrition value is "unknown". The engine withholds
the related claim and the UI shows an *Unverified information* warning.

## Running locally

Requires Node.js 20 or newer.

```bash
npm install
```

```bash
npm run dev
```

Open the printed URL (default http://localhost:5173). To try it on your phone
on the same Wi-Fi, run `npm run dev -- --host` and open the network URL.

| Command | Purpose |
|---|---|
| `npm run dev` | Development server |
| `npm test` | Unit tests (Vitest): the predefined test cases (TC-01 … TC-20) plus dataset and router checks |
| `npm run build` | Type-check and production build to `dist/` |
| `npm run preview` | Serve the production build (port 4173) |
| `npm run lint` | Lint with oxlint |
| `npm run check:ui` | Scripted browser check plus screenshots (needs Playwright, see below) |

### Scripted browser check (optional)

`scripts/ui-check.mjs` drives the built app in headless Chromium. It covers
TC-11 and TC-15 and an end-to-end flow, and saves screenshots to
`evidence/screenshots/`. Playwright is not a project dependency:

```bash
npm i -D playwright && npx playwright install chromium
```

```bash
npm run build && npm run preview
```

Then, in a second terminal:

```bash
npm run check:ui
```

## Project structure

```
src/
  data/            demonstration dataset (ingredients.ts, recipes.ts)
  lib/             framework-free logic
    recommend.ts   rules, scoring, held-back logic, no-match suggestions
    shopping.ts    shopping-list builder, pack rounding, totals
    scenarios.ts   data-gap simulations
    format.ts      currency and quantity formatting
    types.ts       domain types
    __tests__/     Vitest suites (TC-01 … TC-14, dataset integrity)
  components/      UI building blocks, generated plate illustration
  screens/         Plan, Store, Recipes, Recipe, List, Settings, Demo Data & Testing
evidence/          academic evidence (see evidence/README.md)
scripts/           browser check
```

The logic in `src/lib` has no React dependency, so it is tested in isolation.
Ingredients are separate records referenced by id, which keeps later features
(such as substitutions, intentionally **not** in V1) possible without a data rewrite.

## Live demo (GitHub Pages)

https://r-m-schulz.github.io/platewise/

The workflow in [`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml)
runs the unit tests, builds the app and publishes `dist/` on every push to
`main`. It can also be run manually from the **Actions** tab. One-time setup in
the repository: **Settings → Pages → Build and deployment → Source: GitHub
Actions**. Asset paths are relative (`base: './'`) and routing uses hashes, so
the app works under the `/platewise/` subpath without extra configuration.

## Deploying to Vercel

The app is a static Vite build with hash-based routing, so no server or
rewrite rules are needed.

1. Push the repository to GitHub (see below).
2. In Vercel: **Add New → Project → Import** the repository.
3. Vercel detects Vite: build command `npm run build`, output directory `dist`. No environment variables are needed.
4. Deploy.

Alternatively, using the Vercel CLI:

```bash
npx vercel
```

## Putting it on GitHub

Create an empty repository on GitHub (no README or .gitignore), then:

```bash
git remote add origin https://github.com/<your-username>/platewise.git
```

```bash
git push -u origin main
```

## Scope of Version 1

**Included:** preferences, two simulated demo stores with availability,
rule-based recommendations, recipe details, a store-specific scaled shopping
list, data-reliability handling and simulation, and settings saved in the
browser (`localStorage` only, nothing leaves the device).

**Deliberately excluded:** ingredient substitution, accounts and login, saved
profiles, payments, retailer APIs, real prices or stock, GPS, pantry tracking,
AI/LLM integrations, and backend infrastructure. Version 2 will be decided after real user testing
(`evidence/E-version-2-change-decisions.md`).

## Known limitations

See [`evidence/A-mvp-overview.md`](evidence/A-mvp-overview.md#5-known-limitations). In short: demo data only,
simplified allergen model, illustrations instead of photos, one recipe per
list, simulated stores only, Chromium-only automated checks, and no
user testing yet.

## Development note

This prototype was built with AI-assisted development (Claude Code), directed
by the author's brief and reviewed through tests and screenshots. That is
separate from the product itself, which uses no AI at runtime. The development
process is documented in [`evidence/B-development-log.md`](evidence/B-development-log.md).
