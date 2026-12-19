# Test plan: medusa-dtc-e2e

Feature name (kebab-case, kept for the whole pipeline): `medusa-dtc-e2e`. Every test title is grouped under `describe("medusa-dtc-e2e: <area>")`, so `--grep "medusa-dtc-e2e"` selects the whole feature.

**Status: DRAFT.** This plan is a 20-case E2E subset of the Phase 1 plan `qa/benchmark/phase-01/TEST_PLAN.md`. The acceptance criteria are still waiting for a person to confirm them (Phase 1 blocked.md, Q-AC-0). The expected values below are the ones Phase 1 derived from code (C-code) or observation (C-obs). None were added in Phase 2.

Source: `qa/benchmark/phase-01/REQUIREMENTS_TRACEABILITY.md` (AC-*) and `TEST_PLAN.md` (TC-*). Selectors come from the storefront source and were checked live in a read-only Amikoo explore pass (`qa/benchmark/phase-02/explore/`, steps files in `.amikoo/flows/`).

Contract: none. The store and admin API shapes come from `@medusajs/medusa` 2.25.0 validators in `node_modules`.

Tags:
- `@readonly`: the test writes no data.
- `@mutates`: the test creates carts, customers, orders or products. It needs a disposable DB and `E2E_ALLOW_DATA_MUTATION=true`.

| TC | AC | Test case | Level | Tag | Data needed | Selectors |
|---|---|---|---|---|---|---|
| TC-121 | AC-CAT-01 | a filter matching nothing shows "No products matched these filters." | e2e | @readonly | seeded catalog | searchbox "Search products"; testId "products-list", "no-products" |
| TC-123 | AC-CAT-02 | changing the category sort removes the page parameter | e2e | @readonly | category `shirts` | testId "sort-by-container" → label text "Price: Low -> High" (radios are hidden) |
| TC-126 | AC-CAT-03 | keyword search returns matching products with a count | e2e (plan level was api) | @readonly | seeded catalog (q=shirt → 2) | testId "search-container", "search-results"; link "Medusa T-Shirt", "Medusa Sweatshirt" |
| TC-133 | AC-PDP-02 | selecting an option updates the url v_id to the matching variant | e2e | @readonly | seeded T-Shirt; variant id read from the store API | group "Select Size" / "Select Color" → radio by value (click the label); testId "add-product-button" |
| TC-133 | AC-PDP-02 | an invalid v_id falls back to the default variant | e2e | @readonly | seeded T-Shirt | same |
| TC-132 | AC-PDP-02 | add button shows "Out of stock" and is disabled for a variant with zero stock | e2e | @mutates | product with S (unmanaged) and M (managed, no stock), created through the admin API and deleted after | testId "product-availability", "add-product-button" |
| TC-030 | AC-CART-01 | adding a product from the product page creates a cart with one unit at €10.00 | e2e | @mutates | new guest session | group "Select Size" radio "M"; testId "add-product-button", "nav-cart-link", "product-row", "product-select-button", "cart-subtotal" |
| TC-031 | AC-CART-02 | changing the quantity to 3 updates the subtotal to €30.00 | e2e | @mutates | guest cart with 1 × T-Shirt M/Black (API, cookie) | testId "product-select-button", "cart-subtotal" (`data-value`), "nav-cart-link" |
| TC-032 | AC-CART-02 | removing the only line item shows the empty cart | e2e | @mutates | guest cart with 1 item | the only button in testId "product-row" (Q-SEL-1); testId "empty-cart-message" |
| TC-036 | AC-CART-05 | applying an unknown promotion code shows an error and leaves totals unchanged | e2e | @mutates | guest cart with 1 item; random code | testId "add-discount-button", "discount-input", "discount-apply-button", "discount-error-message", "cart-total" (`data-value`) |
| TC-039 | AC-CART-07 | empty cart shows the empty-state text and an explore products link | e2e | @readonly | no cart cookie | testId "empty-cart-message"; heading "Cart"; link "Explore products" |
| TC-080 | AC-AUTH-01 | a new customer registers and lands on the account overview | e2e | @mutates | unique email, password generated at runtime | button "Join us"; testId "register-page" → "first-name-input", "last-name-input", "email-input", "password-input"; button "Join"; testId "welcome-message", "customer-email" |
| TC-083 | AC-AUTH-03 | a customer signs in with valid credentials | e2e | @mutates | customer registered through the store API | testId "login-page" → "email-input", "password-input"; button "Sign in"; testId "welcome-message", "customer-email" |
| TC-084 | AC-AUTH-03 | sign in with a wrong password shows an error and creates no session | e2e | @mutates | customer registered through the API | testId "login-error-message"; heading "Welcome back"; no `_medusa_jwt` cookie |
| TC-086 | AC-AUTH-05 | account sub-pages show the sign-in form to anonymous visitors (orders, profile, addresses) | e2e | @readonly | none | heading "Welcome back"; button "Sign in" |
| TC-087 | AC-AUTH-06 | a guest cart is attached to the customer on sign in | e2e | @mutates | guest cart with 1 item + API customer | testId "nav-cart-link", "product-row"; API `cart.customer_id` |
| TC-001 | AC-CHK-01 | guest completes checkout with manual payment and sees the order confirmation | e2e | @mutates | guest cart with 1 item | testId "shipping-*-input", "shipping-country-select", "submit-address-button", "delivery-option-radio", "submit-delivery-option-button", radio "Manual Payment", "submit-payment-button", "submit-order-button", "order-complete-container", "order-email", "order-id" |
| TC-003 | AC-CHK-02 | cart is empty after an order is placed | e2e | @mutates | guest cart → order | testId "empty-cart-message", "nav-cart-link" |
| TC-006 | AC-CHK-04 | address step blocks continue while a required shipping field is empty (7 fields) | e2e | @mutates | guest cart with 1 item | the 7 required `shipping-*` testIds; native `validity.valueMissing` |
| TC-010 | AC-CHK-06 | delivery step lists Standard and Express shipping at €10.00 each | e2e | @mutates | guest cart with address and email set through the API | testId "delivery-option-radio" |
| TC-014 | AC-CHK-09 | checkout without a cart shows the not-found page | e2e | @readonly | no cart cookie | heading "Page not found"; link "Go to frontpage" |

## Blocked

- **TC-122** (AC-CAT-01, paginates 12 per page) was **not selected**. It needs at least 13 products, and the seed has 4. The explorer confirmed that `product-pagination` does not render.
- **TC-120** (sort by price) was **not selected**. Every seeded price is €10, so price order can't be told apart without new data.
- **TC-124** (page beyond the last) is blocked on Q-CAT-1, because the expected empty state is undefined.

Questions that affect the tests that were selected and written:
- TC-080, TC-083 and TC-087 assume email verification is **off**. If it is on, the app shows a verification message instead of the overview (Phase 1 Q-AUTH-1).
- TC-032 has no stable remove selector (Q-SEL-1).
