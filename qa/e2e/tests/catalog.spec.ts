import { expect, test } from "../fixtures"
import { seed, uniqueSuffix } from "../support/data/test-data"

/**
 * Product catalog: store listing, category sort and keyword search.
 * Plan: qa/plans/medusa-dtc-e2e.md (TC-121, TC-123, TC-126). All read-only.
 */
test.describe("medusa-dtc-e2e: product catalog", () => {
  test("a filter matching nothing shows \"No products matched these filters.\"", { tag: "@readonly" }, async ({ storePage }) => {
    await storePage.goto()
    // Wait for the real list (not the loading skeleton) before filtering.
    await expect(storePage.productsList.getByRole("link", { name: new RegExp(seed.tShirt.title) })).toBeVisible()

    await storePage.filterBy(`zzqq-no-match-${uniqueSuffix()}`)

    await expect(storePage.noProductsMessage).toHaveText("No products matched these filters.")
    await expect(storePage.productsList).toHaveCount(0)
  })

  test("changing the category sort removes the page parameter", { tag: "@readonly" }, async ({ categoryPage, page }) => {
    // Start on page 2 so a page parameter is present before sorting.
    await categoryPage.goto(seed.shirtsCategoryHandle, "?page=2")
    await expect(categoryPage.sortContainer).toBeVisible()

    await categoryPage.sortBy("Price: Low -> High")

    await expect(page).toHaveURL((url) => url.searchParams.get("sortBy") === "price_asc")
    expect(new URL(page.url()).searchParams.has("page")).toBe(false)
  })

  test("keyword search returns matching products with a count", { tag: "@readonly" }, async ({ searchPage }) => {
    await searchPage.goto("shirt")

    // Observed in Phase 1 (explore/pages/search-q.txt): both seeded shirts match.
    await expect(searchPage.container.getByText("2 products found", { exact: true })).toBeVisible()
    await expect(searchPage.resultLink(seed.tShirt.title)).toBeVisible()
    await expect(searchPage.resultLink(seed.sweatshirt.title)).toBeVisible()
  })
})
