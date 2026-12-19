import { expect, test } from "../../fixtures"

/**
 * Migrated from qa/migration-input/cypress/e2e/catalog.cy.js (Phase 7).
 * Source: at least one product card is rendered on /dk/store.
 */
test.describe("Product catalog", () => {
  test("displays products in the storefront", { tag: "@readonly" }, async ({ storePage }) => {
    await storePage.goto()

    // One <li> per product card inside the real list (not the loading skeleton).
    const productCards = storePage.productsList.getByRole("listitem")
    // Web-first wait for the first card, then the count check ("have.length.at.least", 1).
    await expect(productCards.first()).toBeVisible()
    expect(await productCards.count()).toBeGreaterThanOrEqual(1)
  })
})
