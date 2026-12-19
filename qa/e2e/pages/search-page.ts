import { Locator } from "@playwright/test"
import { BasePage } from "./base-page"

/** /{cc}/search?q=: server-rendered keyword search results. */
export class SearchPage extends BasePage {
  get container(): Locator {
    return this.page.getByTestId("search-container")
  }

  get results(): Locator {
    return this.page.getByTestId("search-results")
  }

  async goto(query: string): Promise<void> {
    await this.page.goto(this.localized(`/search?q=${encodeURIComponent(query)}`))
  }

  resultLink(productTitle: string): Locator {
    return this.results.getByRole("link", { name: productTitle })
  }
}
