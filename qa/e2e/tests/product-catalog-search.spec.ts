import { expect, test } from "../fixtures"
import { seed } from "../support/data/test-data"

/**
 * Product catalog search on /{cc}/store (search box over the product listing).
 * Plan: qa/plans/product-catalog-search.md (TC-SRCH-01..03). All read-only.
 * AC-SRCH-02 (no match) is covered by catalog.spec.ts and not repeated here.
 * Q-SRCH-1 ("shirt" vs Sweatshirt on /store) is open and deliberately not asserted.
 */
const SEEDED_TITLES = [
  seed.tShirt.title,
  seed.sweatshirt.title,
  seed.sweatpants.title,
  seed.shorts.title,
]

test.describe("product-catalog-search: store search box", () => {
  test.beforeEach(async ({ storePage }) => {
    await storePage.goto()
    // Wait for the real list (not the loading skeleton) before searching.
    await expect(storePage.productLink(seed.tShirt.title)).toBeVisible()
  })

  test("a keyword narrows the store listing to the matching products", { tag: "@readonly" }, async ({ storePage }) => {
    await storePage.filterBy("sweat")

    // Both "sweat" products stay listed...
    await expect(storePage.productLink(seed.sweatshirt.title)).toBeVisible()
    await expect(storePage.productLink(seed.sweatpants.title)).toBeVisible()
    // ...and the non-matching ones are gone, which proves "only".
    await expect(storePage.productLink(seed.tShirt.title)).toHaveCount(0)
    await expect(storePage.productLink(seed.shorts.title)).toHaveCount(0)
  })

  test("clearing the search restores the full product listing", { tag: "@readonly" }, async ({ storePage }) => {
    // Narrow first, and confirm the listing really changed before clearing.
    await storePage.filterBy("sweat")
    await expect(storePage.productLink(seed.tShirt.title)).toHaveCount(0)

    await storePage.clearSearch()

    await expect(storePage.searchInput).toHaveValue("")
    // Assert by seeded titles, not total card count: other suites may add products.
    for (const title of SEEDED_TITLES) {
      await expect(storePage.productLink(title)).toBeVisible()
    }
    await expect(storePage.noProductsMessage).toHaveCount(0)
  })

  test("the clear search button shows only while the search box has text", { tag: "@readonly" }, async ({ storePage }) => {
    await expect(storePage.clearSearchButton).toHaveCount(0)

    await storePage.filterBy("sweat")
    await expect(storePage.clearSearchButton).toBeVisible()

    await storePage.clearSearch()
    await expect(storePage.clearSearchButton).toHaveCount(0)
    await expect(storePage.searchInput).toHaveValue("")
  })
})
