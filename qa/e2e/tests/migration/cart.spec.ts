import { expect, test } from "../../fixtures"

/**
 * Migrated from qa/migration-input/cypress/e2e/cart.cy.js (Phase 7).
 * Source assertion kept verbatim: the text "Your shopping bag is empty" is visible.
 */
test.describe("Shopping cart", () => {
  test("displays an empty cart for a new visitor", { tag: "@readonly" }, async ({ context, cartPage, page }) => {
    // cy.clearCookies(): a Playwright context is already fresh; cleared explicitly to keep the intent visible.
    await context.clearCookies()
    await cartPage.goto()

    // cy.contains() is a case-sensitive substring match, as is getByText without exact.
    await expect(page.getByText("Your shopping bag is empty")).toBeVisible()
  })
})
