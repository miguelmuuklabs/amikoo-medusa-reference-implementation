import { expect, Locator } from "@playwright/test"
import type { AddressInput } from "../support/api/store-api"
import { BasePage } from "./base-page"

export type CheckoutStep = "address" | "delivery" | "payment" | "review"

/** Shipping-address fields that the address step marks as required. */
export const requiredShippingFields = {
  "first name": "shipping-first-name-input",
  "last name": "shipping-last-name-input",
  address: "shipping-address-input",
  "postal code": "shipping-postal-code-input",
  city: "shipping-city-input",
  country: "shipping-country-select",
  email: "shipping-email-input",
} as const

export type RequiredShippingField = keyof typeof requiredShippingFields

/**
 * /{cc}/checkout?step=...: the four-step checkout (address, delivery,
 * payment, review). Steps are driven by the `step` query parameter.
 */
export class CheckoutPage extends BasePage {
  async goto(step?: CheckoutStep): Promise<void> {
    await this.page.goto(this.localized(`/checkout${step ? `?step=${step}` : ""}`))
  }

  /** Asserts the step that is open, via the URL the app pushes. */
  async expectStep(step: CheckoutStep, countryCode = this.countryCode): Promise<void> {
    await expect(this.page).toHaveURL(
      new RegExp(`/${countryCode}/checkout\\?(.*&)?step=${step}(&|$)`)
    )
  }

  // Address step
  field(testId: string): Locator {
    return this.page.getByTestId(testId)
  }

  get submitAddressButton(): Locator {
    return this.page.getByTestId("submit-address-button")
  }

  /** Fills the shipping address and email, optionally leaving one required field empty. */
  async fillShippingAddress(
    address: AddressInput,
    email: string,
    options: { skip?: RequiredShippingField } = {}
  ): Promise<void> {
    const values: Record<RequiredShippingField, string> = {
      "first name": address.first_name,
      "last name": address.last_name,
      address: address.address_1,
      "postal code": address.postal_code,
      city: address.city,
      country: address.country_code,
      email,
    }
    for (const [name, testId] of Object.entries(requiredShippingFields) as [RequiredShippingField, string][]) {
      if (name === options.skip) continue
      if (name === "country") {
        await this.field(testId).selectOption(values[name])
      } else {
        await this.field(testId).fill(values[name])
      }
    }
  }

  // Delivery step
  get deliveryOptions(): Locator {
    return this.page.getByTestId("delivery-option-radio")
  }

  deliveryOption(name: string): Locator {
    return this.deliveryOptions.filter({ hasText: name })
  }

  get continueToPaymentButton(): Locator {
    return this.page.getByTestId("submit-delivery-option-button")
  }

  // Payment step
  paymentOption(title: string): Locator {
    return this.page.getByRole("radio", { name: new RegExp(title) })
  }

  get continueToReviewButton(): Locator {
    return this.page.getByTestId("submit-payment-button")
  }

  // Review step
  get placeOrderButton(): Locator {
    return this.page.getByTestId("submit-order-button")
  }

  /**
   * Drives a guest checkout through every step with the given delivery and
   * payment options, ending when the order confirmation URL is reached.
   */
  async completeGuestCheckout(input: {
    address: AddressInput
    email: string
    deliveryOption: string
    paymentOption: string
  }): Promise<void> {
    await this.goto("address")
    await this.fillShippingAddress(input.address, input.email)
    await this.submitAddressButton.click()
    await this.expectStep("delivery", input.address.country_code)

    await this.deliveryOption(input.deliveryOption).click()
    await expect(this.continueToPaymentButton).toBeEnabled()
    await this.continueToPaymentButton.click()
    await this.expectStep("payment", input.address.country_code)

    await this.paymentOption(input.paymentOption).click()
    await expect(this.continueToReviewButton).toBeEnabled()
    await this.continueToReviewButton.click()
    await this.expectStep("review", input.address.country_code)

    await this.placeOrderButton.click()
    await expect(this.page).toHaveURL(
      new RegExp(`/${input.address.country_code}/order/[^/]+/confirmed$`)
    )
  }
}
