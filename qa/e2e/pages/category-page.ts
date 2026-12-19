import { Locator } from "@playwright/test"
import { BasePage } from "./base-page"

/** /{cc}/categories/{handle}: server-rendered category listing with sort. */
export class CategoryPage extends BasePage {
  get sortContainer(): Locator {
    return this.page.getByTestId("sort-by-container")
  }

  async goto(handle: string, query = ""): Promise<void> {
    await this.page.goto(this.localized(`/categories/${handle}${query}`))
  }

  /**
   * Sort radios are visually hidden; the visible control is the label
   * ("Latest Arrivals", "Price: Low -> High", "Price: High -> Low").
   */
  async sortBy(label: string): Promise<void> {
    await this.sortContainer.getByText(label, { exact: true }).click()
  }
}
