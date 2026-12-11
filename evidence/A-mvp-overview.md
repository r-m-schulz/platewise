# A. MVP overview — Platewise Version 1

Platewise is an exploratory, mobile-first web prototype. You set a dietary
goal and a budget, it suggests suitable recipes from a small demonstration
dataset, and it turns the chosen recipe into a scaled shopping list. It was
built for an individual university assignment (Digital Entrepreneurship & AI).
It is **not** a product of, or affiliated with, any retailer.

## 1. What the assignment committed to, and where it is delivered

| Part 2 commitment | Delivered in V1 | Where |
|---|---|---|
| Diet and budget preferences | Goal (high protein, vegetarian, gluten-free), budget per serving (€1.50–€8.00), servings (1–6), optional time limit (15 / 30 / 45 min) | Plan screen |
| Suitable recipe recommendations with nutritional and estimated pricing information | 15-recipe dataset, rule-based filtering and ranking, match labels, score breakdown, protein/kcal/cost per serving, labelled as estimates | Recipes and recipe-detail screens |
| An ingredient shopping list | Quantities scaled to servings, whole-pack purchase quantities, tick-off checkboxes, progress, recipe cost vs till cost | List screen |

## 2. Implemented features

**Plan (preferences)**
- Three goal options with plain-language rule descriptions.
- Budget slider with €2 / €3 / €5 shortcuts; servings stepper; time segmented control.
- The submit button shows the live number of matches ("Show 7 recipes").

**Recipes (discovery)**
- Deterministic filter and rank (`src/lib/recommend.ts`).
- Cards show cost per serving, time, protein, kcal and match labels:
  *Within your budget, Budget-friendly, High protein, Quick to prepare, Vegetarian, No gluten ingredients listed*.
- Caution labels for data gaps: *Price incomplete, Allergen info incomplete, Nutrition missing, Vegetarian status unconfirmed*.
- **Held back** section: recipes that fit budget and time but whose dietary fit cannot be confirmed, with the reason.
- **No-match state**: concrete suggestions, each with the number of recipes it would return (e.g. "Raise budget to €2.50, 1 recipe would match").

**Recipe detail**
- Estimated time, cost, protein and energy, each tagged *Estimate*, *Partial* or *Missing*.
- "Why it's recommended" with an expandable score breakdown (goal 40, budget 30, time 20, data completeness 10).
- Clear status for held-back ("Unverified: not recommended as …") and out-of-preference recipes.
- Ingredients scaled to the chosen servings, allergen summary (contains / may contain / information missing), method steps.

**Shopping list**
- Grouped by shop area; quantities needed, packs to buy, pack price.
- Two clearly separated costs:
  - **At the till**: whole packs (e.g. 2 × 500 g chicken for a 600 g need).
  - **Recipe cost**: servings × cost per serving, i.e. only the share actually used.
- Cupboard staples (oil, spices, stock, soy sauce, butter) are listed but excluded from the till total by default, with a switch to include them.
- Checkboxes, progress bar, "Clear ticks", unpriced and allergen-missing flags.

**Data (reliability and transparency)**
- Dataset identity, counts and known gaps.
- Plain-language description of the rules.
- **Simulate a data gap**: four switches remove one piece of information each (spinach allergens, salmon nutrition, salmon price, feta vegetarian status). They show the before/after effect on match and held-back counts.
- Switch to show or hide held-back recipes.
- "Not medical or dietary advice" statement.

## 3. Data-reliability logic (functional, not just a disclaimer)

| Situation | Behaviour |
|---|---|
| Ingredient allergen data missing (`allergens: null`) | Never treated as allergen-free. A gluten-free claim is withheld and the recipe is held back. The allergen panel lists the ingredient under "Information missing". |
| "May contain gluten" (oats) | Treated as not gluten-free. |
| Vegetarian status unknown (`vegetarian: null`, e.g. hard cheese with unstated rennet) | Recipe cannot be matched as vegetarian; held back. |
| Nutrition missing | Cannot be matched as high protein; no "High protein" label; shown as "Missing". |
| Price missing | Cost shown as a lower bound with "+", labelled "Price incomplete"; budget check uses priced items and says so. |
| Gluten-free match | Labelled "No gluten ingredients listed", never "safe". Every recipe states that the prototype cannot judge suitability for coeliac disease or allergies. |

## 4. Technology choices

| Choice | Reason |
|---|---|
| React 19 + TypeScript + Vite 8 | Brief's preferred stack; fast build; static output deploys to Vercel with no server. |
| Tailwind CSS 4 | Design tokens defined once in `src/index.css` (`@theme`), consistent spacing and colour. |
| Lucide icons | Lightweight, consistent icon set. |
| Self-hosted fonts (@fontsource: Young Serif, Figtree) | No external font requests; works offline and on Vercel. |
| Typed local dataset (`src/data/*.ts`) | No backend needed. Type checking catches malformed records. |
| Hand-written hash router | Back button and deep links work without a routing dependency or Vercel rewrites. |
| Vitest | Fast unit tests for the engine and calculations. |
| Generated SVG plate illustrations | Reliable imagery without licensing uncertainty or broken external links (see limitations). |

No runtime AI or LLM is used. No API keys, accounts, analytics or external services are required.

## 5. Known limitations

- **Demonstration data only.** Prices, pack sizes and nutrition values were estimated by the developer for this prototype. They have not been checked against any retailer or product label. Not suitable for real dietary decisions.
- **Simplified allergen model.** Only the allergens relevant to the 15 recipes are tracked, and cross-contamination is modelled only where a "may contain" statement was entered.
- **No food photography.** Each recipe shows a generated illustration. The data model supports a photo URL (`image`) with the illustration as fallback, but no licensed photos were added.
- **One recipe per shopping list.** Lists for several recipes, and merging ingredients across recipes, are not implemented.
- **No persistence.** Preferences, ticks and simulations reset on reload. This is intentional (no stored profiles in V1).
- **Fixed thresholds.** "High protein" is a single 30 g rule, regardless of body weight or meal type. Score weights are design choices and have not been validated with users.
- **Browser coverage.** Automated checks ran in Chromium only. Safari/iOS and assistive technologies have not been tested (see C, section 4).
- **No user testing yet.** No usability findings exist; section D prepares for them.

## 6. Implemented vs. future possibilities

| Implemented in V1 | Not implemented (possible future work, **not** validated as user needs) |
|---|---|
| Rule-based filtering and ranking | Learning from user behaviour; any AI/LLM features |
| Local demo dataset | Retailer product data, live prices, store availability |
| Single-recipe shopping list | Weekly plans, multi-recipe lists |
| In-memory preferences | Accounts, saved dietary profiles |
| Data-gap simulation | Real data-quality monitoring of product master data |
| — | Ingredient substitution (deliberately excluded from V1 scope) |
| — | Payments, checkout, retailer APIs |

Version 2 will be decided only after real testing and feedback (see E).
