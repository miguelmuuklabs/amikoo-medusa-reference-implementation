import { Locator, Page } from "@playwright/test"
import { env } from "../config/env"

/** Shared navigation and header elements for every storefront page. */
export abstract class BasePage {
  constructor(
    protected readonly page: Page,
    protected readonly countryCode: string = env.countryCode
  ) {}

  /** Prefixes a storefront path with the country segment, e.g. /dk/store. */
  protected localized(path: string): string {
    return `/${this.countryCode}${path.startsWith("/") ? path : `/${path}`}`
  }

  /** Header cart link, rendered as "Cart (<item count>)". */
  get navCartLink(): Locator {
    return this.page.getByTestId("nav-cart-link")
  }
}
