import { expect, test } from "../fixtures"
import { seed } from "../support/data/test-data"

/**
 * Product variants: option selection, URL v_id sync and stock state.
 * Plan: qa/plans/medusa-dtc-e2e.md (TC-133, TC-132).
 */
test.describe("medusa-dtc-e2e: product variants", () => {
  test("selecting an option updates the url v_id to the matching variant", { tag: "@readonly" }, async ({ productPage, storeApi, tShirt, page }) => {
    const expected = storeApi.findVariant(tShirt, { Size: "L", Color: "Black" })

    await productPage.goto(seed.tShirt.handle)
    await productPage.selectOption("Size", "L")
    await productPage.selectOption("Color", "Black")

    await expect(productPage.optionRadio("Size", "L")).toBeChecked()
    await expect(productPage.optionRadio("Color", "Black")).toBeChecked()
    await expect(page).toHaveURL((url) => url.searchParams.get("v_id") === expected.id)
    await expect(productPage.addToCartButton).toHaveText("Add to cart")
    await expect(productPage.addToCartButton).toBeEnabled()
  })

  test("an invalid v_id falls back to the default variant", { tag: "@readonly" }, async ({ productPage, storeApi, tShirt, page }) => {
    // The seeded variants share variant_rank and created_at, so their order is
    // undefined and the store API's order can differ from the list the static
    // page renders. Take the default variant from the page itself: with no
    // v_id, the app writes the variant it preselected into the URL.
    await productPage.goto(seed.tShirt.handle)
    await expect(page).toHaveURL((url) => tShirt.variants.some((v) => v.id === url.searchParams.get("v_id")))
    const expected = tShirt.variants.find((v) => v.id === productPage.currentVariantId())!
    // App rule: the default is the first in-stock variant (the seeded T-shirt is stocked).
    expect(storeApi.isInStock(expected), `default variant ${expected.id} is in stock`).toBe(true)

    await productPage.goto(seed.tShirt.handle, "?v_id=variant_does_not_exist")

    // The app rewrites v_id to the variant it selected: the default variant.
    await expect(page).toHaveURL((url) => url.searchParams.get("v_id") === expected.id)
    const optionTitle = new Map(tShirt.options.map((o) => [o.id, o.title]))
    // The radios shown as checked are the selected variant's option values.
    for (const opt of expected.options) {
      await expect(productPage.optionRadio(optionTitle.get(opt.option_id)!, opt.value)).toBeChecked()
    }
    await expect(productPage.addToCartButton).toHaveText("Add to cart")
    await expect(productPage.addToCartButton).toBeEnabled()
  })

  test("add button shows \"Out of stock\" and is disabled for a variant with zero stock", { tag: "@mutates" }, async ({ productPage, outOfStockProduct }) => {
    await productPage.goto(outOfStockProduct.handle)

    // Control: the in-stock size can be added.
    await productPage.selectOption("Size", outOfStockProduct.inStockSize)
    await expect(productPage.availability).toHaveText("In stock")
    await expect(productPage.addToCartButton).toBeEnabled()

    await productPage.selectOption("Size", outOfStockProduct.outOfStockSize)

    await expect(productPage.availability).toHaveText("Out of stock")
    await expect(productPage.addToCartButton).toHaveText("Out of stock")
    await expect(productPage.addToCartButton).toBeDisabled()
  })
})
