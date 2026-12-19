import { Locator } from "@playwright/test"
import { BasePage } from "./base-page"

/** /{cc}/store: client-side product listing backed by the search index. */
export class StorePage extends BasePage {
  get searchInput(): Locator {
    return this.page.getByRole("searchbox", { name: "Search products" })
  }

  get noProductsMessage(): Locator {
    return this.page.getByTestId("no-products")
  }

  get productsList(): Locator {
    return this.page.getByTestId("products-list")
  }

  /** Rendered only while the search box holds text (store-search-box/index.tsx). */
  get clearSearchButton(): Locator {
    return this.page.getByRole("button", { name: "Clear search" })
  }

  /**
   * A product card link inside the listing. Its accessible name is
   * "<title> <price>", so the title is matched as a substring.
   */
  productLink(title: string): Locator {
    return this.productsList.getByRole("link", { name: title })
  }

  async goto(): Promise<void> {
    await this.page.goto(this.localized("/store"))
  }

  async filterBy(text: string): Promise<void> {
    await this.searchInput.fill(text)
  }

  async clearSearch(): Promise<void> {
    await this.clearSearchButton.click()
  }
}
