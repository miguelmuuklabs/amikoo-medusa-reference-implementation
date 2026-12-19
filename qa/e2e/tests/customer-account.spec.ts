import { expect, test } from "../fixtures"
import { newCustomerIdentity, seed } from "../support/data/test-data"

/**
 * Customer accounts: register, sign in, failed sign in, protected pages and
 * guest-cart transfer. Plan: qa/plans/medusa-dtc-e2e.md
 * (TC-080, TC-083, TC-084, TC-086, TC-087).
 */
test.describe("medusa-dtc-e2e: customer accounts", () => {
  test("a new customer registers and lands on the account overview", { tag: "@mutates" }, async ({ accountPage }) => {
    // Registering through the UI writes a customer; the identity is unique per run.
    const identity = newCustomerIdentity()
    await accountPage.goto()
    await accountPage.openRegister()

    await accountPage.register(identity)

    await expect(accountPage.welcomeMessage).toHaveText(`Hello ${identity.first_name}`)
    await expect(accountPage.customerEmail).toHaveText(identity.email)
  })

  test("a customer signs in with valid credentials", { tag: "@mutates" }, async ({ accountPage, customer }) => {
    await accountPage.goto()

    await accountPage.signIn(customer.email, customer.password)

    await expect(accountPage.welcomeMessage).toHaveText(`Hello ${customer.first_name}`)
    await expect(accountPage.customerEmail).toHaveText(customer.email)
  })

  test("sign in with a wrong password shows an error and creates no session", { tag: "@mutates" }, async ({ accountPage, customer, context }) => {
    await accountPage.goto()

    await accountPage.signIn(customer.email, `${customer.password}-wrong`)

    // Error text is passed through from the backend and not specified.
    await expect(accountPage.loginError).toBeVisible()
    await expect(accountPage.signInHeading).toBeVisible()
    await expect(accountPage.welcomeMessage).toHaveCount(0)
    const cookies = await context.cookies()
    expect(cookies.find((c) => c.name === "_medusa_jwt" && c.value !== "")).toBeUndefined()
  })

  for (const subPage of ["/orders", "/profile", "/addresses"]) {
    test(`account sub-pages show the sign-in form to anonymous visitors (${subPage})`, { tag: "@readonly" }, async ({ accountPage, page }) => {
      await accountPage.goto(subPage)

      await expect(accountPage.signInHeading).toBeVisible()
      await expect(accountPage.signInButton).toBeVisible()
      // Observed: the form is served at the same URL, without a redirect.
      await expect(page).toHaveURL(new RegExp(`/account${subPage}$`))
    })
  }

  test("a guest cart is attached to the customer on sign in", { tag: "@mutates" }, async ({ createGuestCart, customer, accountPage, cartPage, storeApi }) => {
    const cart = await createGuestCart({ quantity: 1 })
    expect(cart.customer_id ?? null).toBeNull()
    await accountPage.goto()

    await accountPage.signIn(customer.email, customer.password)
    await expect(accountPage.welcomeMessage).toBeVisible()

    // Proof of transfer: the same cart id now carries the customer's id,
    // and the cart still holds the item for the signed-in shopper.
    await cartPage.goto()
    await expect(cartPage.row(seed.tShirt.title)).toHaveCount(1)
    const after = await storeApi.getCart(cart.id)
    expect(after.customer_id).toBe(customer.id)
  })
})
