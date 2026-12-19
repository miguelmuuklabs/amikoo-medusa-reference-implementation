import { Locator } from "@playwright/test"
import { BasePage } from "./base-page"

/** /{cc}/products/{handle}: product detail with option pickers and add to cart. */
export class ProductPage extends BasePage {
  async goto(handle: string, query = ""): Promise<void> {
    await this.page.goto(this.localized(`/products/${handle}${query}`))
  }

  /** Fieldset whose legend is "Select <option title>", e.g. "Select Size". */
  optionGroup(optionTitle: string): Locator {
    return this.page.getByRole("group", { name: `Select ${optionTitle}` })
  }

  optionRadio(optionTitle: string, value: string): Locator {
    return this.optionGroup(optionTitle).getByRole("radio", { name: value, exact: true })
  }

  /**
   * The radio input is sr-only and Playwright check() times out on it
   * (phase-02 explore, pdp-variant); the user clicks the visible label.
   */
  async selectOption(optionTitle: string, value: string): Promise<void> {
    await this.optionGroup(optionTitle).getByText(value, { exact: true }).click()
  }

  get addToCartButton(): Locator {
    return this.page.getByTestId("add-product-button")
  }

  get availability(): Locator {
    return this.page.getByTestId("product-availability")
  }

  get price(): Locator {
    // Live-verified unique on the product page (phase-02/explore/testid-verify).
    return this.page.getByTestId("product-price")
  }

  /** Current ?v_id= value of the page URL. */
  currentVariantId(): string | null {
    return new URL(this.page.url()).searchParams.get("v_id")
  }
}
