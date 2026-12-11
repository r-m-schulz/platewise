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
| D1 | **Rule-based engine, no LLM at runtime.** Hard filters (goal, budget, time), then a 100-point score: goal 40, budget 30, time 20, data completeness 10. | The brief and the interview finding that simple, explainable algorithms can be more appropriate than generative AI. Every recommendation can be traced to a rule and shown to the user. |
| D2 | **Three-state checks (pass / fail / unknown)**, with "unknown" producing a *held back* status. | Makes "missing data is never safe" part of the logic itself. Reflects the interview finding that reliable allergen and nutrition data is a prerequisite for personalisation. |
| D3 | **"May contain gluten" counts as not gluten-free**, and gluten-free matches are labelled "No gluten ingredients listed", not "gluten-free" or "safe". | Avoids implying medical suitability. |
| D4 | **All money in whole cents; recipe cost = cost per serving (rounded once) × servings.** | Guarantees that the card price multiplies exactly into the list total. Avoids one-cent mismatches from rounding item by item. |
| D5 | **Two costs on the list: "At the till" (whole packs) and "Recipe cost" (share used).** | Pack sizes rarely match recipe quantities. The budget filter uses recipe cost, so the till figure must be explained, not hidden. |
| D6 | **Cupboard staples excluded from the till total by default** (switch to include). | A 500 ml bottle of oil for a 10 ml need would otherwise dominate small baskets. Staples stay visible in the list and in the recipe cost. |
| D7 | **Data-gap simulator** built as pure functions that return a modified copy of the dataset. | Gives a visible, repeatable demonstration of missing-data behaviour. The tests use exactly the same code path. |
| D8 | **Generated plate illustrations instead of photos.** | Licensed photos could not be sourced from the development environment, and made-up image links would break. The `image` field and an `onError` fallback are in place for real photos later. |
| D9 | **In-memory state and a small hash router.** | Brief excludes accounts and saved profiles. Hash routing keeps the back button working with zero configuration on Vercel. |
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
