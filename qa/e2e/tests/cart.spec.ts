import { expect, test } from "../fixtures"
import { seed, uniqueSuffix } from "../support/data/test-data"

/**
 * Shopping cart: add, quantity, remove, promotion code, empty state.
 * Plan: qa/plans/medusa-dtc-e2e.md (TC-030, TC-031, TC-032, TC-036, TC-039).
 */
test.describe("medusa-dtc-e2e: shopping cart", () => {
  test("adding a product from the product page creates a cart with one unit at €10.00", { tag: "@mutates" }, async ({ productPage, cartPage }) => {
    await productPage.goto(seed.tShirt.handle)

    // Choose an explicit variant and confirm the UI applied it before adding,
    // so a click on the default variant (S/White) cannot pass by accident.
    await productPage.selectOption("Size", "M")
    await productPage.selectOption("Color", "Black")
    await expect(productPage.optionRadio("Size", "M")).toBeChecked()
    await expect(productPage.optionRadio("Color", "Black")).toBeChecked()
    await productPage.addToCartButton.click()

    // The header count is the shopper-visible confirmation of the new cart.
    await expect(productPage.navCartLink).toHaveText("Cart (1)")

    await cartPage.goto()
    await expect(cartPage.rows).toHaveCount(1)
    await expect(cartPage.variantLabel(seed.tShirt.title)).toHaveText("Variant: M / Black")
    await expect(cartPage.quantitySelect(seed.tShirt.title)).toHaveValue("1")
    await expect(cartPage.subtotal).toHaveText(seed.unitPriceLabel)
  })

  test("changing the quantity to 3 updates the subtotal to €30.00", { tag: "@mutates" }, async ({ createGuestCart, cartPage }) => {
    await createGuestCart({ quantity: 1 })
    await cartPage.goto()
    await expect(cartPage.subtotal).toHaveText(seed.unitPriceLabel)

    await cartPage.quantitySelect(seed.tShirt.title).selectOption("3")

    await expect(cartPage.quantitySelect(seed.tShirt.title)).toHaveValue("3")
    await expect(cartPage.linePrice(seed.tShirt.title)).toHaveText("€30.00")
    await expect(cartPage.subtotal).toHaveText("€30.00")
    await expect(cartPage.subtotal).toHaveAttribute("data-value", "30")
    await expect(cartPage.navCartLink).toHaveText("Cart (3)")
  })

  test("removing the only line item shows the empty cart", { tag: "@mutates" }, async ({ createGuestCart, cartPage }) => {
    await createGuestCart({ quantity: 1 })
    await cartPage.goto()
    await expect(cartPage.rows).toHaveCount(1)

    await cartPage.removeButton(seed.tShirt.title).click()

    await expect(cartPage.emptyCartMessage).toBeVisible()
    await expect(cartPage.navCartLink).toHaveText("Cart (0)")
  })

  test("applying an unknown promotion code shows an error and leaves totals unchanged", { tag: "@mutates" }, async ({ createGuestCart, cartPage }) => {
    await createGuestCart({ quantity: 1 })
    await cartPage.goto()
    const totalBefore = await cartPage.total.getAttribute("data-value")
    expect(totalBefore).not.toBeNull()

    await cartPage.applyPromotionCode(`NOPE-${uniqueSuffix()}`)

    // The error text comes from the backend and is not specified, so only
    // its presence is asserted (Phase 1 TEST_PLAN TC-036 note).
    await expect(cartPage.promotionError).toBeVisible()
    await expect(cartPage.promotionError).not.toHaveText("")
    await expect(cartPage.total).toHaveAttribute("data-value", totalBefore!)
  })

  test("empty cart shows the empty-state text and an explore products link", { tag: "@readonly" }, async ({ cartPage }) => {
    await cartPage.goto()

    await expect(cartPage.emptyCartMessage.getByRole("heading", { name: "Cart" })).toBeVisible()
    await expect(cartPage.emptyCartMessage).toContainText(
      "You don't have anything in your cart. Let's change that, use the link below to start browsing our products."
    )
    await expect(cartPage.exploreProductsLink).toHaveAttribute("href", /\/store$/)
  })
})
