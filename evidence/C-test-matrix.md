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
| TC-15 | Empty states | (a) Open the List tab before choosing a recipe. (b) Hide held-back recipes on the Data screen. | (a) An empty state explains there is no list yet and offers a button to browse recipes. (b) The held-back section disappears from the recipe screen. | Auto-UI |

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
