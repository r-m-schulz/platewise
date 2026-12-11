# B. Development log — Platewise Version 1

**Date of build:** 11 December 2026 (single development session).
**How it was built:** the code, dataset and documents were produced with an
AI coding assistant (Claude Code) working in a cloud development container,
directed by the student's written brief. This is **AI-assisted software
development**. The finished app itself contains **no AI features**: its
recommendations come from fixed, deterministic rules.

Entries record decisions and problems that actually occurred in this session.
Nothing here describes user feedback, because none has been collected yet.

## 1. Major decisions

| # | Decision | Why |
|---|---|---|
| D1 | **Rule-based engine, no LLM at runtime.** Hard filters (goal, budget, time), then a 100-point score: goal 40, budget 30, time 20, data completeness 10 *(weights revised in round 2, R2-D5)*. | The brief and the interview finding that simple, explainable algorithms can be more appropriate than generative AI. Every recommendation can be traced to a rule and shown to the user. |
| D2 | **Three-state checks (pass / fail / unknown)**, with "unknown" producing a *held back* status. | Makes "missing data is never safe" part of the logic itself. Reflects the interview finding that reliable allergen and nutrition data is a prerequisite for personalisation. |
| D3 | **"May contain gluten" counts as not gluten-free**, and gluten-free matches are labelled "No gluten ingredients listed", not "gluten-free" or "safe". | Avoids implying medical suitability. |
| D4 | **All money in whole cents; recipe cost = cost per serving (rounded once) × servings.** | Guarantees that the card price multiplies exactly into the list total. Avoids one-cent mismatches from rounding item by item. |
| D5 | **Two costs on the list: "At the till" (whole packs) and "Recipe cost" (share used).** | Pack sizes rarely match recipe quantities. The budget filter uses recipe cost, so the till figure must be explained, not hidden. |
| D6 | **Cupboard staples excluded from the till total by default** (switch to include). | A 500 ml bottle of oil for a 10 ml need would otherwise dominate small baskets. Staples stay visible in the list and in the recipe cost. |
| D7 | **Data-gap simulator** built as pure functions that return a modified copy of the dataset. | Gives a visible, repeatable demonstration of missing-data behaviour. The tests use exactly the same code path. |
| D8 | **Generated plate illustrations instead of photos.** | Licensed photos could not be sourced from the development environment, and made-up image links would break. The `image` field and an `onError` fallback are in place for real photos later. |
| D9 | **In-memory state and a small hash router.** *(State part superseded in round 2 by R2-D8: local browser saving.)* | Brief excludes accounts and saved profiles. Hash routing keeps the back button working with zero configuration on Vercel. |
| D10 | **Substitution deliberately not built.** Ingredients are separate records referenced by id, so a later substitution feature would not need a data rewrite. | Scope rule from the brief. |
| D11 | **Expected test outcomes written before tests were run** (`C-test-matrix.md`). They came from the rules and hand arithmetic, not from the engine's output. | Academic integrity: the expectations are independent of the implementation. |

## 2. Issues encountered and changes made

| # | Issue (what actually happened) | Change |
|---|---|---|
| 1 | A variable was named `cost€` in the scoring code. `€` is not a valid JavaScript identifier character. Noticed while reviewing the code, before the first compile. | Renamed to `costEur`. |
| 2 | The tofu stir-fry referenced an ingredient id `tofu` that had not been added to the catalogue. Noticed while reviewing the dataset. | Added "Firm tofu" to the catalogue. A dataset-integrity test now fails if any recipe references an unknown ingredient. |
| 3 | First test execution: all 41 Vitest assertions passed. Engine costs were then printed and compared with the hand calculations: all 15 matched to the cent, including turkey chilli, which sits on a rounding boundary (≈ €1.775 → €1.78). | No change needed. Recorded so the first-run pass is not overstated: the tests check the rules as specified, not real-world accuracy. |
| 4 | Tooling slip: a one-off script to print costs was started with Vitest's root set to `/`, so it scanned the whole file system and hung. | Stopped it and ran the script from inside the project instead. No effect on the app. |
| 5 | The servings control used a `<legend>` that was not the first child of its `<fieldset>`, which is invalid HTML and weakens screen-reader labelling. | Replaced with a labelled group. |
| 6 | **Visual review (screenshots at 390 px):** in recipes with rice and a sauce (chilli), the sauce layer was drawn over the whole plate and hid the rice completely. | A sauce layer that is not the first layer is now drawn as a smaller pool beside the grain. Rechecked in screenshots. |
| 7 | **Visual review:** the display serif uses old-style numerals, so figures like "€3.41" and "10 min" sat unevenly in the stats row and totals. | Numerical values switched to the sans-serif (Figtree, semibold). The serif is kept for headings. |
| 8 | **Logic gap found in the UI:** prawn fried rice (no nutrition data) is above a €3 budget. Its detail page said only "above your budget" and did not mention that protein could not be confirmed. | Out-of-preference explanations now also list an "unknown" goal reason. |
| 9 | The Data screen's "known gaps" count included the oats' "may contain gluten" note. That is real data, not a gap. | Gaps are now counted only for genuinely missing fields (5 gaps: 1 recipe, 4 ingredients). |
| 10 | A simulation was titled "salmon tray bake", which does not match the recipe's name. | Renamed to "the lemon salmon recipe". |
| 11 | **Flaky browser check:** the scripted UI check failed intermittently (E2E-6, then E2E-2). Cause: the script checked visibility with a non-waiting call immediately after navigation, before React re-rendered. | Script now waits up to 3 s for the expected element or heading. Afterwards it passed 6 consecutive runs plus the recorded run. The app itself was not changed for this. |
| 12 | The linter warned that two component files also exported non-component helpers, which breaks fast refresh during development. | Moved `DEFAULT_PREFS` and `cx` into `src/lib/`. Lint is clean. |
| 13 | **Visual review:** on the no-match screen, the suggestion buttons inherited centred text from the surrounding panel, so their two lines were misaligned. | Suggestion buttons set to left-aligned text; rechecked in the final screenshot `mobile-07-no-match.png`. |
| 14 | **Visual review:** at 390 × 844 the sticky "Show recipes" button sat on top of the budget slider on first view, and content showed through a gap between the button and the tab bar. The same pattern affected the recipe-detail button. | Button now sits flush on the tab bar with a solid ivory band behind it. Intro heading reduced from 34 px to 30 px and form spacing tightened, so goal and budget are both visible before scrolling. Rechecked in `mobile-01-preferences.png` and `mobile-03-recipe-detail.png`. |
| 15 | Preparing an in-Claude preview showed two portability problems. Links used `#/recipe/<id>` paths, which embedded viewers may strip. The production build referenced assets from the site root (`/assets/…`), so it only worked when served from a domain root. | Router now writes plain hashes (`#recipes`, `#recipe-<id>`) and still accepts old `#/…` links (2 new router tests). The Vite build uses relative asset paths (`base: './'`). The browser check was re-run: 12/12 pass. |

## 3. Verification performed in this session

- `npm test`: 43 tests: 41 for the 15 test cases plus dataset checks, and 2 router tests added in entry 15 (all pass).
- `npm run build` (TypeScript check plus production build): succeeds.
- `npm run lint` (oxlint): no warnings.
- `node scripts/ui-check.mjs`: 12 browser checks at 390 × 844 and 1280 × 860 (all pass, no console errors). Screenshots in `evidence/screenshots/`.
- The developer (AI assistant) **viewed** the screenshots of every screen at mobile and desktop size and made changes 6–10, 13 and 14 from them. This is a visual review by the developer, **not** user testing.

## 4. Lessons so far (developer perspective, not user findings)

- Writing the missing-data cases as explicit states (`null` → "unknown") was simpler than adding disclaimers afterwards. It also made the tests straightforward to write.
- Cost consistency depends on deciding *where* rounding happens. Rounding once per serving removed a whole class of mismatches.
- Screenshot review caught presentation problems (layering, numerals) and one logic-communication gap (entry 8) that unit tests could not.

---

## 5. Pre-user-testing design refinements (round 2, 11 December 2026)

**Status.** These changes are **design refinements made before any user
testing**. They follow a second written brief from the student. They were
**not** caused by user feedback, because no user testing has taken place yet.
They are still Version 1 and do not implement anything from the Version 2
decision template (E). They were built with the same AI coding assistant.

**Scope boundaries kept.** The app is still frontend only. It has no
retailer API, no real stock information, no GPS, no pantry tracking, no
ingredient substitutions, no backend and no AI at runtime.

### Decisions

| # | Decision | Why |
|---|---|---|
| R2-D1 | **Two clearly fictional demo stores** in a fictional town, "Brindle Bay": Fernlea Market (large supermarket, reference prices) and Tidewell Express (compact discount store, about 10% cheaper, smaller range, some different pack sizes). Each has a generated sample catalogue with deliberate differences. | Makes the store choice meaningful in a demo without implying real retailer data. Fictional names avoid any confusion with real companies. |
| R2-D2 | **Three availability states: in stock, unavailable, check in store (unknown).** Only an explicit "in stock" record counts as available. A product listed without a status, or no record at all, is *unknown*. | Same principle as for allergens: missing information is never treated as confirmation. |
| R2-D3 | **"Only recipes fully in stock" filter, off by default.** When on, recipes with an unavailable item are excluded, and recipes with an unknown item are *held back*, not matched. | Keeps the default view varied. The filter is there for users who want certainty. |
| R2-D4 | **Store-aware costs.** The selected store's product pack and price are used, with fallback to the reference estimate when the store has no price. | Makes the store matter to the budget, not only to availability. |
| R2-D5 | **Score weights changed to goal 35, budget 25, time 15, store 15, data 10** (previously 40/30/20/10). Store points = share of ingredients *confirmed* in stock; unknown earns nothing. | Stock now influences ranking, but cannot outweigh the dietary goal or the budget. |
| R2-D6 | **Till total counts only confirmed in-stock items.** Items to check are totalled separately ("if found"). Unavailable items are listed under "Before you go" but not counted. | Avoids a total that silently assumes stock that is not confirmed. |
| R2-D7 | **Less restrictive first-visit defaults:** no dietary goal ("No preference", a new option), €4.00, 2 servings, any time, Fernlea selected. All 15 recipes appear on first visit (previously high protein at €3.00 gave 7). | A first-time tester can see the variety of the collection before narrowing it down. |
| R2-D8 | **Local saving in the browser only** (`localStorage`): preferences, store, current list, ticks and two display switches. Saved data is validated on load, with field-by-field fallback to defaults. Data-gap simulations are never saved. A "Clear saved settings" button is on the Data screen. | The brief asked for saved preferences. There are still no accounts or server, and nothing leaves the device. |
| R2-D9 | **Schematic map, not a real map.** An inline SVG of the fictional town with a fixed "Demo start" point. Distances are illustrative and labelled as such; no geolocation is requested. | Gives a familiar store-picker feel with no location data or map provider. |
| R2-D10 | Store screen added as a fifth tab. The mobile layout has no decorative phone frame. | Store choice is easy to find and change at any point. |

### Issues encountered and changes made (round 2)

| # | Issue (what actually happened) | Change |
|---|---|---|
| R2-1 | Adding `storeId` and `onlyAvailable` to the preferences type broke compilation of the V1 test helper and of the defaults file (two TypeScript errors). | The V1 test helper now sets `storeId: null` explicitly, so TC-01 … TC-15 keep running in reference mode. The defaults were updated (R2-D7). The 43 V1 tests then passed unchanged. |
| R2-2 | The new "No preference" goal adds a no-match suggestion ("Remove the dietary goal"). TC-14 listed suggestions exactly, so its expected result had to change. | TC-14 was re-specified in the test matrix **before** it was re-run. |
| R2-3 | All new store cases (TC-16 … TC-20) passed on their first execution; no engine change was needed. | — |
| R2-4 | **Logic bug found while wiring the Data screen:** the "Remove the price of salmon fillets" simulation removed only the reference price. With a store selected, costs come from the store's product price, so the simulation had no effect. A throwaway check confirmed it: the salmon recipe at Fernlea still showed a complete €3.52 per serving. | The simulation now removes the price everywhere it is held. Two supporting tests cover it and the new stock-gap scenario. |
| R2-5 | Added a fifth simulation, "Remove Fernlea Market's stock record for eggs", to demonstrate that unknown stock becomes "check in store". | — |
| R2-6 | **Visual review (390 px):** on the store map, the Tidewell Express pin covered the "Demo start" label. | Tidewell moved closer to the harbour on the map; the start label now sits above its marker. Rechecked in a new screenshot. |
| R2-7 | **Visual review:** on the Plan screen, the store card's subtitle ("… km from demo start") was cut off with an ellipsis. | Shortened to the format and distance. |
| R2-8 | Test-count error in the developer's own draft of the results: the first draft said 16 new tests, but the test file contains 18 for TC-16 … TC-20 plus 2 supporting tests. | Corrected against the verbose test output before recording. |

### Verification performed (round 2)

- `npm test`: 63 tests pass (43 from V1, 18 for TC-16 … TC-20, 2 supporting).
- `npm run build` (typecheck plus production build): succeeds. `npm run lint`: no warnings.
- `scripts/ui-check.mjs`: 18 of 18 browser checks pass at 390 × 844 and 1280 × 860, with no console errors.
- The developer viewed the new screenshots (store screen, recipes, recipe detail and list at Tidewell, desktop store screen) and made changes R2-6 and R2-7 from them. This is a developer visual review, **not** user testing.

### Known limitations (round 2)

- Store data is a generated sample, not a realistic range. Every ingredient has a product, apart from the deliberate gaps.
- The list follows the currently selected store. Switching stores re-prices the existing list and keeps the ticks.
- Only Chromium was tested. Safari behaviour with storage blocked (private browsing) was not tested (C, M-07).

## 6. Pre-user-testing design refinements (round 3, 11 December 2026)

These changes were requested by the developer before any user testing. They are
**not** changes caused by user feedback; no user testing has taken place.

### Decisions

| # | Decision | Why |
|---|---|---|
| R3-D1 | **Recipe illustrations redrawn as recognisable dishes.** Each of the 15 recipes now has its own composed SVG drawing (vessel, main component, sides and garnish: e.g. salmon fillet with potatoes, lemon and green beans), replacing the generic abstract layers. The old generic art remains as a fallback for any recipe without a drawing. | The developer judged that the generic art did not read as the named dish. Still no photography and no licensed images. |
| R3-D2 | **Data tab moved out of the main navigation** into Settings (gear icon in the header) → *Advanced* → *Demo Data & Testing*. The page content is unchanged apart from the title and a back link to Settings. The mobile "Demo data" header badge was kept and still opens the page. | The data page is evidence and testing tooling for the prototype, not an everyday shopping task. The data-quality warnings shown on recipes and the shopping list are deliberately unchanged and stay visible to users. |

### Issues encountered and changes made (round 3)

| # | Issue (what actually happened) | Change |
|---|---|---|
| R3-1 | **Developer visual review of the new drawings** found several that did not read as food: chicken slices looked like sausages, wraps looked like baguettes, noodles covered only half the bowl, the omelette plate looked empty, and the peanut-butter drizzle on the oats looked like a worm and then like insect legs. | Each was redrawn (fanned chicken slices, cut wrap halves showing the filling, noodles spread across the bowl, a fuller omelette plate, a peanut-butter dollop) and re-checked on a contact sheet of all 15 dishes. |
| R3-2 | After the Data page gained a back link, the scripted browser check timed out on TC-15 (b): it force-clicked the hidden switch input, which now sat under the fixed bottom navigation. This was a test-script problem, not an app fault; the switch worked when clicked normally. | The script now clicks the visible switch label, as a user would. |

### Verification performed (round 3)

- `npm test`: 64 tests pass (63 from earlier rounds plus 1 supporting check that every recipe has a drawing).
- `npm run build` (typecheck plus production build): succeeds. `npm run lint`: no warnings.
- `scripts/ui-check.mjs`: 22 of 22 browser checks pass at 390 × 844 and 1280 × 860, with no console errors (supporting checks E2E-12 … E2E-15 in the test matrix).
- The developer viewed the Settings, Demo Data & Testing and desktop header screenshots. This is a developer visual review, **not** user testing.
