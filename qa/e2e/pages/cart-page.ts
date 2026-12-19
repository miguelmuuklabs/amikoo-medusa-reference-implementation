import { Locator } from "@playwright/test"
import { BasePage } from "./base-page"

/** /{cc}/cart: line items, quantity, promotion codes and totals. */
export class CartPage extends BasePage {
  async goto(): Promise<void> {
    await this.page.goto(this.localized("/cart"))
  }

  get emptyCartMessage(): Locator {
    return this.page.getByTestId("empty-cart-message")
  }

  get exploreProductsLink(): Locator {
    return this.emptyCartMessage.getByRole("link", { name: "Explore products" })
  }

  /** Cart page body; the header dropdown reuses some testIds (cart-subtotal). */
  get container(): Locator {
    return this.page.getByTestId("cart-container")
  }

  get rows(): Locator {
    return this.container.getByTestId("product-row")
  }

  row(productTitle: string): Locator {
    return this.rows.filter({ has: this.page.getByTestId("product-title").getByText(productTitle, { exact: true }) })
  }

  quantitySelect(productTitle: string): Locator {
    return this.row(productTitle).getByTestId("product-select-button")
  }

  /**
   * The remove control has no accessible name and drops its testId
   * (Phase 1 Q-SEL-1). It is the only button inside a cart row, so it is
   * located by role scoped to the row.
   */
  /** Rendered as "Variant: <variant title>", e.g. "Variant: M / Black". */
  variantLabel(productTitle: string): Locator {
    return this.row(productTitle).getByTestId("product-variant")
  }

  /** Line total (unit price x quantity) for the row. */
  linePrice(productTitle: string): Locator {
    return this.row(productTitle).getByTestId("product-price")
  }

  removeButton(productTitle: string): Locator {
    return this.row(productTitle).getByRole("button")
  }

  get subtotal(): Locator {
    return this.container.getByTestId("cart-subtotal")
  }

  get total(): Locator {
    return this.container.getByTestId("cart-total")
  }

  get addPromotionButton(): Locator {
    return this.page.getByTestId("add-discount-button")
  }

  get promotionInput(): Locator {
    return this.page.getByTestId("discount-input")
  }

  get applyPromotionButton(): Locator {
    return this.page.getByTestId("discount-apply-button")
  }

  get promotionError(): Locator {
    return this.page.getByTestId("discount-error-message")
  }

  async applyPromotionCode(code: string): Promise<void> {
    await this.addPromotionButton.click()
    await this.promotionInput.fill(code)
    await this.applyPromotionButton.click()
  }
}
