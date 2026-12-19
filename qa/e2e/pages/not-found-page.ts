import { Locator } from "@playwright/test"
import { BasePage } from "./base-page"

/** The storefront not-found page rendered by notFound(). */
export class NotFoundPage extends BasePage {
  get heading(): Locator {
    return this.page.getByRole("heading", { name: "Page not found" })
  }

  get frontPageLink(): Locator {
    return this.page.getByRole("link", { name: "Go to frontpage" })
  }
}
