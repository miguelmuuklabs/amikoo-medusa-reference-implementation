# Test plan: product-catalog-search

**Status: CONFIRMED.** A person confirmed AC-SRCH-01..03 at the stage-3 checkpoint of the amikoo-qa run on 2026-12-18. Q-SRCH-1 was left open on purpose and is not asserted.

Source: derived from code (`apps/storefront/src/modules/store/components/store-search-box/index.tsx`, `apps/storefront/src/modules/store/templates/index.tsx`, `apps/storefront/src/modules/store/components/store-hits/index.tsx` lines 51-77), plus the earlier draft criteria AC-CAT-01 and AC-CAT-03 in `qa/benchmark/phase-01/REQUIREMENTS_TRACEABILITY.md` (lines 118 and 120). Those Phase 1 drafts are unconfirmed in their own right; AC-SRCH-01..03 were confirmed separately here. Behavior was checked against the running app (`http://localhost:8000/dk/store`) on 2026-12-18 with a read-only browser probe, and against the exploration evidence in `.amikoo/flows/store-filter.json` and `qa/benchmark/phase-02/explore/store-filter/` (step-7 snapshot: searchbox "Search products", button "Clear search").
Contract: none. The storefront calls `POST /store/search` through `@medusajs/instantsearch-adapter` (`apps/storefront/src/lib/search-client.ts`).
Existing coverage: `qa/TEST_COVERAGE_MAP.md` (2026-12-18, scoped to this feature).

## Scope

This plan covers the `/{cc}/store` search box only. Country: `dk`. Nothing here covers cart, checkout or authentication.

## Acceptance criteria (confirmed 2026-12-18)

- **AC-SRCH-01**: On `/{cc}/store`, typing an existing product keyword into the searchbox "Search products" narrows the listing (testId `products-list`) to the matching products only.
- **AC-SRCH-02**: A keyword that matches no product shows testId `no-products` with the text "No products matched these filters.", and no `products-list`.
- **AC-SRCH-03**: Clicking "Clear search" (testId `store-search-clear`) empties the input and restores the full listing. The button is rendered only while the input is non-empty (`{inputValue && (...)}` in `store-search-box/index.tsx`).

## Seed facts the cases rely on

The cases rely on these seeded products. They are read only, and no test creates or changes any data. Titles come from `apps/backend/src/migration-scripts/initial-data-seed.ts` (lines 350, 531, 627 and 723):

| Title | Handle | In `qa/e2e/support/data/test-data.ts` today |
|---|---|---|
| Medusa T-Shirt | t-shirt | yes (`seed.tShirt`) |
| Medusa Sweatshirt | sweatshirt | yes (`seed.sweatshirt`) |
| Medusa Sweatpants | sweatpants | **no, so add `seed.sweatpants`** |
| Medusa Shorts | shorts | **no, so add `seed.shorts`** |

The probe on the running app (2026-12-18) showed these results on `/dk/store`. Each product card is a `link` named "<title> €10.00" inside `products-list`.

- No query: all four products.
- "sweat": Medusa Sweatshirt and Medusa Sweatpants only. The URL becomes `?product%5Bquery%5D=sweat`.
- "shirt": **Medusa T-Shirt only.** See open question Q-SRCH-1.
- "shorts": Medusa Shorts only.
- After clicking "Clear search": all four products, searchbox value "", the query parameter is removed, and the button "Clear search" count is 0.

## Test cases

| TC | AC | Test case | Level | Data needed | Selectors (e2e) | Notes |
|---|---|---|---|---|---|---|
| TC-SRCH-01 | AC-SRCH-01 | a keyword narrows the store listing to the matching products | e2e | None created. Uses seeded Medusa Sweatshirt, Medusa Sweatpants, Medusa T-Shirt and Medusa Shorts. Keyword "sweat" | searchbox "Search products"; testId "products-list"; link "Medusa Sweatshirt" and link "Medusa Sweatpants" (both visible inside products-list); link "Medusa T-Shirt" and link "Medusa Shorts" (count 0 inside products-list) | `@readonly`. Wait first for the full list: the T-Shirt link is visible, as in `catalog.spec.ts:12`. Then type the keyword. The negative assertions are what prove "only". Use web-first assertions and no fixed wait for the 250 ms debounce. Use the seeded titles as substring names, because the accessible name also includes the price |
| — | AC-SRCH-02 | **existing**: a filter matching nothing shows "No products matched these filters." | e2e | None created. Random `zzqq-no-match-<suffix>` term | searchbox "Search products"; testId "no-products"; testId "products-list" | **Already covered** by `qa/e2e/tests/catalog.spec.ts:9` (TC-121 in `qa/plans/medusa-dtc-e2e.md`). It asserts `no-products` toHaveText "No products matched these filters." and `products-list` toHaveCount(0). Passed in run `.amikoo/runs/2026-12-19T01-19-26-232Z`. Reuse it and add no new test |
| TC-SRCH-02 | AC-SRCH-03 | clearing the search restores the full product listing | e2e | None created. Keyword "sweat", then clear. All four seeded products | searchbox "Search products"; button "Clear search"; testId "products-list"; testId "no-products"; links "Medusa T-Shirt", "Medusa Sweatshirt", "Medusa Sweatpants", "Medusa Shorts" | `@readonly`. Narrow with "sweat" first, and wait until link "Medusa T-Shirt" has count 0 so the listing is really narrowed. Click "Clear search". Then assert the searchbox toHaveValue(""), all four seeded links are visible in products-list, and testId "no-products" toHaveCount(0). Assert by seeded titles, not by total card count: `@mutates` tests can create products in parallel, for example the `outOfStockProduct` fixture |
| TC-SRCH-03 | AC-SRCH-03 | the clear search button shows only while the search box has text | e2e | None created | searchbox "Search products"; button "Clear search" | `@readonly`. On load, button "Clear search" toHaveCount(0). After filling "sweat" it is visible. After clicking it, toHaveCount(0) again. The UI state comes from the `{inputValue && ...}` branch |

Cases per level: e2e 3 new (plus 1 existing reused), api 0, unit 0.

## Infrastructure to reuse and the changes it needs

- Config: `playwright.config.ts`. The project `chromium-readonly` runs with `grep: /@readonly/`. Tag every new test `{ tag: "@readonly" }`.
- Fixtures: `qa/e2e/fixtures/index.ts` → `storePage`. No new fixture is needed.
- Page object: `qa/e2e/pages/store-page.ts` already has `searchInput` (searchbox "Search products"), `productsList`, `noProductsMessage`, `goto()` and `filterBy()`. **Add** `clearSearchButton` → `getByRole("button", { name: "Clear search" })`, a `clearSearch()` method, and optionally `productLink(title)` → `productsList.getByRole("link", { name: title })`.
- Seed data: `qa/e2e/support/data/test-data.ts`. **Add** `sweatpants: { handle: "sweatpants", title: "Medusa Sweatpants" }` and `shorts: { handle: "shorts", title: "Medusa Shorts" }`, quoted from `initial-data-seed.ts`.
- Test file: `qa/e2e/tests/product-catalog-search.spec.ts`, with `describe("product-catalog-search")`. Leave `catalog.spec.ts` unchanged.

## Deferred (not planned in this pass)

These items are out of the requested scope or have no runner. They are listed so the gap stays visible:

| Item | Why deferred |
|---|---|
| The search query is restored from the URL (`?product[query]=`) on reload or deep link (`InstantSearch routing`) | Outside the three criteria. Lower priority (TEST_COVERAGE_MAP gap 5) |
| `products-error` "Couldn't load products…" when `/store/search` fails | Outside the three criteria. It would need a `page.route` mock |
| Backend `/store/search` matching: searchable fields, typo tolerance, published-only scope (TC-128 / AC-CAT-04) | API level. The project has no backend API or integration test runner with tests (`apps/backend/integration-tests/` holds only `setup.js`). **Uncovered: runner gap** |
| `/{cc}/search?q=` no-match text "No products match your search. Try a different keyword." | A different page (Store API `listProducts`, not the index). Outside the three criteria |
| `/search` limits: query cut at 200 characters, at most 24 results (TC-127) | Outside the three criteria |

## Open questions (need a person's confirmation)

- **AC-SRCH-01..03: confirmed** by a person at the stage-3 checkpoint (2026-12-18).
- **Q-SRCH-1: should "shirt" match "Medusa Sweatshirt" on `/store`?** Today `/dk/store` with "shirt" lists only Medusa T-Shirt. The `/search?q=shirt` page lists both shirts ("2 products found", `catalog.spec.ts:31`). AC-SRCH-01 says "matching products" without defining what counts as a match (whole word, prefix or substring). The plan uses "sweat", which narrows unambiguously by prefix, so the AC can still be tested. The "shirt" behavior is recorded but not asserted, because asserting it would pin current behavior that may be wrong. The coverage map's suggested assertion (that "shirt" lists both shirts) does **not** hold on `/store`.

## Blocked

None. Every criterion can be tested as written once it is confirmed.
