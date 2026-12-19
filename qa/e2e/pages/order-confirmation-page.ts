import { Locator } from "@playwright/test"
import { BasePage } from "./base-page"

/** /{cc}/order/{id}/confirmed: shown after a successful order. */
export class OrderConfirmationPage extends BasePage {
  get container(): Locator {
    return this.page.getByTestId("order-complete-container")
  }

  get successHeading(): Locator {
    return this.container.getByRole("heading", { name: /Your order was placed successfully\./ })
  }

  get orderEmail(): Locator {
    return this.container.getByTestId("order-email")
  }

  get orderNumber(): Locator {
    return this.container.getByTestId("order-id")
  }
}
