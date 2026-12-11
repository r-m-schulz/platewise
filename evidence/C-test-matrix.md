# C. Test matrix — Platewise Version 1

> **Status of this document.** Expected results were written **before** any
> test was executed. They were derived from the recommendation rules
> (`src/lib/recommend.ts`, `RULES`) and from hand-worked arithmetic on the
> demonstration dataset. The *Actual result*, *Outcome* and *Observations*
> columns are filled in only from real test output (see section 3 and
> `evidence/test-output/`).

## 1. Conventions

| Item | Meaning |
|---|---|
| **Type: Auto** | Executed by Vitest (`npm test`). Test names start with the TC ID. |
| **Type: Auto-UI** | Executed by a scripted headless-browser check (`scripts/ui-check.mjs`, Playwright). |
| **Type: Manual** | Needs a human with a real device. Not executed by the developer unless stated. |
| Budget | Maximum *estimated recipe cost per serving*, compared in whole cents. |
| HP rule | "High protein" = at least 30 g estimated protein per serving. |
| Default preferences | Not relevant here: every test states its own preferences. |

Hand-calculated per-serving recipe costs used below (demo prices, rounded to cents):
Overnight oats €1.24 · Turkey chilli ≈€1.78 · Dal €1.33 · Burrito bowl €1.26 · Risotto €1.71 ·
Traybake €1.83 (partial — harissa unpriced) · Shakshuka €2.16 · Omelette €2.18 · Tuna salad €2.20 ·
Bolognese €2.37 · Tofu stir-fry €2.38 · Chicken bowl €2.49 · Fajita wraps €2.69 · Prawn fried rice €3.41 · Salmon €3.52.

## 2. Test cases (expected results defined before execution)

| ID | Area | Scenario / input | Expected result | Type |
|---|---|---|---|---|
| TC-01 | High-protein recommendations | Goal High protein, budget €5.00, 2 servings, any time | 8 matches (chicken bowl, oats, turkey chilli, tuna salad, salmon, omelette, bolognese, fajita wraps); every match has protein ≥ 30 g and the "High protein" label. Prawn fried rice (no nutrition data) is **held back**, not matched. | Auto |
| TC-02 | Vegetarian recommendations | Goal Vegetarian, €5.00, any time | 7 matches (oats, dal, tofu stir-fry, shakshuka, omelette, traybake, burrito bowl); no match contains an ingredient marked non-vegetarian. Mushroom risotto is held back because the hard cheese's vegetarian status is unknown. | Auto |
| TC-03 | Gluten-free filtering | Goal Gluten-free, €6.00, any time | 4 matches (dal, salmon, omelette, traybake). Recipes with gluten ingredients (pasta, bread, wraps, noodles, soy sauce) and the oats ("may contain gluten") are excluded. Matches carry "No gluten ingredients listed", never the word "safe". | Auto |
| TC-04 | Gluten-free uncertainty | Same as TC-03 | Turkey chilli, risotto (stock cube) and burrito bowl (fajita seasoning) are **held back** with a reason naming the ingredient with missing allergen data. None of them appears in matches. | Auto |
| TC-05 | Low budget | Goal High protein, €2.00, any time | Exactly 2 matches: overnight oats (€1.24) and turkey chilli (≈€1.78). Omelette (€2.18) and tuna salad (€2.20) are excluded by budget. Every match costs ≤ €2.00 per serving. | Auto |
| TC-06 | Higher budget and partial prices | (a) High protein at €3.00 vs €8.00. (b) Gluten-free €6.00, traybake. | (a) €3.00 → 7 matches (salmon €3.52 excluded); €8.00 → all 8 high-protein recipes. (b) Traybake shows a partial cost (≈€1.83), the label "Price incomplete" and "Within budget (priced items)" instead of "Within your budget". | Auto |
| TC-07 | Multiple constraints | Goal Vegetarian, €2.50, max 15 minutes | Exactly 2 matches: overnight oats (5 min) and omelette (10 min), both labelled "Quick to prepare". | Auto |
| TC-08 | Serving calculation | Omelette for 3 servings | Shopping list needs 9 eggs, 300 g cottage cheese, 150 g spinach, 240 g cherry tomatoes, 15 ml oil. Recipe cost = 3 × €2.18 = €6.54. | Auto |
| TC-09 | Pack rounding | Chicken bowl for 4 servings | 600 g chicken → 2 × 500 g packs (shelf €10.98); 480 g broccoli → 2 heads; 300 g rice → 1 bag. Shelf cost is greater than recipe cost. | Auto |
| TC-10 | Shopping-list totals | Chicken bowl for 4 servings | Recipe cost €9.96 (4 × €2.49). Shelf cost excluding cupboard staples €16.38; including staples (soy sauce, olive oil) €22.16. Each total equals the sum of its item lines; including staples does not change the recipe cost. | Auto |
| TC-11 | Collecting items | Any list; tick, then untick an item | Progress moves 0 → 1 → 0 of N. In the browser, ticking an item visibly checks it and updates the progress counter. | Auto + Auto-UI |
| TC-12 | Missing nutrition | (a) Prawn fried rice. (b) Simulate "Remove nutrition data for the salmon tray bake", High protein €5.00. | (a) Shows "Nutrition missing", never receives the "High protein" label, is held back for High protein. (b) Salmon moves from matches to held back; match count drops from 8 to 7. | Auto |
| TC-13 | Missing allergen information | Simulate "Remove allergen data for baby spinach", Gluten-free €6.00 | Omelette and dal move from matches to held back (2 matches remain: salmon, traybake). The allergen summary lists baby spinach under "information missing". Missing data is never reported as allergen-free. | Auto |
| TC-14 | No-match situation | Goal Gluten-free, €1.50, max 15 minutes | 0 matches. Suggestions offered, each with a correct result count: raise budget to €2.50 (1), remove time limit (1), try high protein (1), try vegetarian (1). Applying a suggestion produces that number of matches. | Auto |
| TC-15 | Empty states | (a) Open the List tab before choosing a recipe. (b) Hide held-back recipes on the Demo Data & Testing screen (Settings → Demo Data & Testing). | (a) An empty state explains there is no list yet and offers a button to browse recipes. (b) The held-back section disappears from the recipe screen. | Auto-UI |

### 2a. Store-availability cases (added 11 December 2026, before execution)

Added during the **pre-user-testing design refinements** (round 2; see
`B-development-log.md`). They are not a response to user feedback; no user
testing has taken place. The expected results below were written from the demo
store catalogues (`src/data/stores.ts`) and hand arithmetic **before** the new
tests were written or run.

Store facts used below (all fictional and simulated):
**Fernlea Market** uses the reference prices; prawns *out of stock*, fajita seasoning
*listed, availability not recorded*, tofu *no catalogue record*.
**Tidewell Express** is about 10% cheaper with some different pack sizes (chicken 300 g €3.29,
basmati 500 g €0.99); salmon, halloumi, risotto rice and prawns *not sold*; baby spinach
*out of stock*; peppers *listed, availability not recorded*; harissa and hard cheese *no record*.

| ID | Area | Scenario / input | Expected result | Type |
|---|---|---|---|---|
| TC-16 | Ingredient availability statuses | Look up individual ingredients at each store | Fernlea, fajita wraps: 7 of 8 ingredients *available*, 1 *unknown* (fajita seasoning, reason "Listed, but no availability recorded"). Fernlea tofu: *unknown* (no record in the catalogue). Fernlea prawns: *unavailable* (out of stock). Tidewell salmon: *unavailable* (not sold there). | Auto |
| TC-17 | Unknown is never treated as available | Fajita wraps at Fernlea, any goal, €5.00: (a) "only fully in stock" off; (b) on | Recipe is not reported as fully available. (a) It is a match showing 1 item to check. (b) It is **held back** (not matched, not excluded) with a reason naming fajita seasoning. | Auto |
| TC-18 | Store changes the recommendations | (a) Default first-visit preferences. (b) Any goal, €5.00, Fernlea, only fully in stock. (c) Same at Tidewell. | (a) All 15 recipes are matches (the refined defaults no longer hide half the collection). (b) 11 matches; fajita wraps, tofu stir-fry and burrito bowl held back (items to check); prawn fried rice excluded (prawns out of stock). (c) 5 matches (oats, turkey chilli, chicken bowl, tofu stir-fry, burrito bowl); fajita wraps, shakshuka (peppers) and bolognese (hard cheese) held back; the other 7 excluded because an ingredient is unavailable. | Auto |
| TC-19 | Store-specific shopping list and cost | Chicken bowl ×4; omelette per serving; store score | Tidewell list names the product "Tidewell Everyday chicken breast fillets", 2 × 300 g, €6.58. Till total excluding staples €10.62; including staples €15.80. Fernlea till excluding staples €16.38. Omelette costs €1.92 per serving at Tidewell vs €2.18 at Fernlea. Chicken bowl store-fit points: Fernlea 15/15; omelette at Tidewell 12/15 (spinach unavailable). | Auto |
| TC-20 | Saved preferences | Save then load; then load corrupted / invalid data | Preferences, selected store, current list and ticked items survive a save–load round trip. Invalid JSON, an unknown store id or out-of-range values fall back to the defaults field by field; the app never crashes on bad saved data. | Auto |
| TC-21 | Store flow in the browser | Choose Tidewell Express on the store map, open shakshuka, add to list | Store screen labels the map and stock as simulated. Recipe cards show an availability line. The list names Tidewell Express and a "Before you go" panel lists peppers as "Check in store"; peppers are not counted in the in-stock till total. | Auto-UI |

**TC-14 re-specified (before re-run).** The new "No preference" goal adds one
suggestion to the no-match case: "Remove the dietary goal" (1 match, overnight
oats). The other four suggestions and their counts are unchanged. TC-01 … TC-15
run in *reference mode* (no store selected), so their other expectations are unchanged.

## 3. Results (executed 11 December 2026)

Raw output: `evidence/test-output/2026-12-11-run-1-unit.txt` (first execution),
`evidence/test-output/2026-12-11-unit-final.txt` (final run) and
`evidence/test-output/2026-12-11-ui-check.txt` (scripted browser check).
Environment: Node 22, Vitest 5.1, headless Chromium via Playwright, in a cloud
development container.

| ID | Actual result | Outcome | Observations |
|---|---|---|---|
| TC-01 | 8 matches, exactly the expected recipes; each has ≥ 30 g protein and the "High protein" label; prawn fried rice is the only held-back recipe. | **Pass** | Ranking order also verified to be descending by score. |
| TC-02 | 7 matches as expected; every ingredient in every match has `vegetarian: true`; risotto held back with a reason naming the Italian hard cheese. | **Pass** | Shows that one unconfirmed ingredient is enough to withhold the claim. |
| TC-03 | 4 matches (dal, salmon, omelette, traybake). Oats excluded with "may contain gluten"; pasta, wraps and soy-sauce recipes excluded. No label contains "safe". | **Pass** | The precautionary "may contain" rule is stricter than ingredient lists alone. |
| TC-04 | Chilli, risotto and burrito bowl held back; reasons name vegetable stock cubes / fajita seasoning; none appear in matches. | **Pass** | Same three recipes are shown in the UI's "Held back" section. |
| TC-05 | Exactly oats and turkey chilli; both ≤ 200 cents; omelette (218 c) and tuna salad (220 c) excluded by budget only. | **Pass** | Engine figures matched the hand calculations to the cent. |
| TC-06 | €3.00 → 7 matches (salmon excluded by budget); €8.00 → 8. Traybake: 183 c, `complete: false`, unpriced = harissa paste, labels "Price incomplete" and "Within budget (priced items)". | **Pass** | Partial costs are compared on the known part and visibly marked "+" in the UI. |
| TC-07 | Exactly omelette and oats, both labelled "Quick to prepare". | **Pass** | — |
| TC-08 | 9 eggs, 300 g, 150 g, 240 g, 15 ml. Recipe cost 654 c = 3 × 218 c. Consistency held for all 15 recipes × 1–6 servings; invalid servings (0, 1.5) rejected. | **Pass** | In the browser, the same list showed €6.54 (E2E-5). |
| TC-09 | Chicken 600 g → 2 packs, 1098 c; broccoli 2 heads; rice 1 bag; shelf cost > recipe cost. | **Pass** | — |
| TC-10 | Recipe 996 c; shelf ex-staples 1638 c; including staples 2216 c; totals equal the item sums; staples = olive oil and soy sauce. | **Pass** | Matched the hand calculation exactly. |
| TC-11 | Unit: progress 0 → 1 → 0 of 5; completion flagged when all 5 ticked. Browser: "0 of 5 collected" → "1 of 5 collected" → "0 of 5 collected". | **Pass** | Browser step was automated, not performed by a person. |
| TC-12 | Prawn fried rice: held back, `unknown`, "Nutrition missing", no "High protein". With the salmon nutrition gap: 7 matches, salmon held back; original dataset unchanged. | **Pass** | — |
| TC-13 | With the spinach gap: matches = salmon, traybake; omelette and dal held back; allergen summary lists "Baby spinach" as missing; omelette shows "Allergen info incomplete" and not "No gluten ingredients listed". | **Pass** | — |
| TC-14 | 0 matches. Suggestions: budget €2.50 (1), remove time limit (1), high protein (1), vegetarian (1). Applying each gave exactly that many matches. Browser: applying "Raise budget to €2.50" showed "1 recipe for you". | **Pass** | — |
| TC-15 | (a) Empty state and "Browse recipes" button shown. (b) "Held back" section absent after the switch was turned off. | **Pass** | Automated browser check; no human usability judgement involved. |

**Summary.** 15 of 15 predefined cases passed. All 41 Vitest assertions passed
on the **first** execution, so no engine change was needed to make them pass.
The scripted browser check failed intermittently in early runs (E2E-6, then
E2E-2). The cause was in the test script, not the app: it read the screen
before React had re-rendered after a navigation. After the script was changed
to wait for the expected element, it passed 6 consecutive runs plus the final
recorded run (see Development log, entry 11). Two supporting router tests were added later
(entry 15). The final recorded unit run therefore shows 43 passing tests.

## 3a. Results, round 2: store refinements (executed 11 December 2026)

Raw output: `evidence/test-output/2026-12-11-round2-run-1-unit.txt` (first
execution of TC-16 … TC-20 and the re-specified TC-14),
`evidence/test-output/2026-12-11-round2-unit-final.txt` (final run, verbose) and
`evidence/test-output/2026-12-11-round2-ui-check.txt` (scripted browser check).

| ID | Actual result | Outcome | Observations |
|---|---|---|---|
| TC-01 … TC-13, TC-15 | Re-run unchanged in reference mode (no store): all assertions pass. | **Pass** | The new score weights (35/25/15/15/10) did not change any match set; the V1 tests check sets and figures, not ranks. |
| TC-14 (re-specified) | 0 matches; the four original suggestions and counts are unchanged, plus "Remove the dietary goal" with 1 result. Applying each gives the promised count. | **Pass** | |
| TC-16 | Fajita wraps at Fernlea: 7 available, 1 unknown (fajita seasoning, "Listed, but no availability recorded"). Tofu at Fernlea unknown, no record. Prawns at Fernlea unavailable (out of stock). Salmon at Tidewell unavailable ("Not sold at Tidewell Express"). | **Pass** | |
| TC-17 | Fajita wraps not fully available. Filter off: a match with 1 to check. Filter on: held back, not excluded; the reason names fajita seasoning. | **Pass** | |
| TC-18 | (a) 15 matches with the default preferences. (b) 11 matches; burrito bowl, fajita wraps and tofu held back; prawn fried rice excluded by store. (c) 5 matches as expected; bolognese, fajita wraps and shakshuka held back; 7 excluded, each with "store" among the reasons. | **Pass** | Matches the hand-worked expectations exactly. |
| TC-19 | Tidewell chicken product "Tidewell Everyday chicken breast fillets", 2 × 300 g, 658 c. Tidewell till 1062 c / 1580 c with staples; Fernlea 1638 c. Omelette 192 c vs 218 c. Store points 15/15 and 12/15. | **Pass** | Engine figures matched the hand calculations to the cent. |
| TC-20 | Round trip preserved every saved field. Invalid JSON and invalid field values fell back to defaults; the unknown recipe gave no list and no ticks. Blocked storage returned defaults without errors. | **Pass** | |
| TC-21 | Store screen showed "Simulated map" and the simulated-stock notice; selecting Tidewell changed the call to action. Cards showed availability lines; the store chip read "Tidewell Express". The shakshuka page showed the store panel with peppers as "Check in store". The list named Tidewell, listed "Mixed peppers" under "Before you go" and showed a separate "items to check" total. | **Pass** | Screenshots `mobile-08` … `mobile-11`, `desktop-04`. |

**Summary (round 2).** All new store cases (TC-16 … TC-21) and the re-specified
TC-14 passed on their **first** execution. 63 Vitest tests pass: the 43 from V1,
18 for TC-16 … TC-20 and 2 supporting scenario tests (entry R2-4 in the
development log). TC-14 gained one assertion inside an existing test. Typecheck and
lint are clean. The browser check recorded 18 of 18 passes with no console errors.
It now includes two supporting checks: E2E-10 (settings survive a reload) and
E2E-11 (clearing saved settings resets the list). These are developer checks,
**not** user-testing results.

Screenshots in `evidence/screenshots/` were regenerated in this round. The V1
baseline versions remain in Git history at commit `9aeb398`.

### Round 3 (11 December 2026): Data page moved into Settings

The Data tab was removed from the main navigation and the same page now opens
from Settings → Demo Data & Testing (development log, section 6). No test case
was re-specified except the route to the switch in TC-15 (b). The unit suite
(64 tests, including one new supporting dataset check that every recipe has a
dish illustration) and the browser check were re-run. The browser check gained
four supporting developer checks:

| ID | Check | Result |
|---|---|---|
| E2E-12 | The bottom navigation shows exactly Plan, Store, Recipes, List (no Data tab) | Pass |
| E2E-13 | Header gear → Settings → "Demo Data & Testing" opens the page, operated with the keyboard (focus + Enter) | Pass |
| E2E-14 | A data-gap simulation still works from the relocated page ("Mark feta’s vegetarian status as unknown" changed the match count from 7 to 6) | Pass |
| E2E-15 | Data-quality warnings are still shown to users on the recipe page ("Unverified information in this recipe") and on the shopping list ("Allergen info missing") | Pass |

The browser check recorded 22 of 22 passes with no console errors, on three
consecutive runs. These are developer checks, **not** user-testing results.

## 4. Manual checks not yet performed

These need a person and a real device. They have **not** been carried out by
the developer, and no results are claimed.

| ID | Check | Status |
|---|---|---|
| M-01 | Touch targets feel comfortable on a physical phone (one-handed use). | Not yet executed |
| M-02 | Text is readable outdoors and in a shop (contrast, size). | Not yet executed |
| M-03 | A first-time user understands the difference between "At the till" and "Recipe cost". | Not yet executed: belongs to the usability session (D) |
| M-04 | Screen-reader walkthrough (VoiceOver / TalkBack) of all four screens. | Not yet executed |
| M-05 | Behaviour in Safari on iOS (safe-area padding, range slider). | Not yet executed: only Chromium was tested |
| M-06 | A first-time user understands "Check in store" (unknown) as different from "In stock" and from "Unavailable". | Not yet executed: belongs to the usability session (D) |
| M-07 | Saved settings behave as expected in Safari private browsing, where storage may be blocked. | Not yet executed |
