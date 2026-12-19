import { expect, test } from "../../fixtures"

/**
 * Migrated from qa/migration-input/cypress/e2e/login.cy.js (Phase 7).
 * Source: email field, password field and sign-in button are all visible on /dk/account.
 */
test.describe("Customer authentication", () => {
  test("displays the customer login form", { tag: "@readonly" }, async ({ accountPage }) => {
    await accountPage.goto()

    // Labels are not linked to inputs (see AccountPage), so the fields are located by test id within the form.
    await expect(accountPage.loginForm.getByTestId("email-input")).toBeVisible()
    await expect(accountPage.loginForm.getByTestId("password-input")).toBeVisible()
    await expect(accountPage.signInButton).toBeVisible()
  })
})
