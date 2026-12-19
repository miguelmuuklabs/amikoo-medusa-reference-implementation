import { test as base, expect } from "@playwright/test"
import { assertMutationAllowed, env } from "../config/env"
import {
  AccountPage,
  CartPage,
  CategoryPage,
  CheckoutPage,
  NotFoundPage,
  OrderConfirmationPage,
  ProductPage,
  SearchPage,
  StorePage,
} from "../pages"
import { AdminApi } from "../support/api/admin-api"
import { StoreApi, StoreCart, StoreProduct } from "../support/api/store-api"
import { newCustomerIdentity, seed, uniqueSuffix } from "../support/data/test-data"

/** Cart cookie name used by the storefront (apps/storefront/src/lib/data/cookies.ts). */
const CART_COOKIE = "_medusa_cart_id"

type PageObjects = {
  storePage: StorePage
  categoryPage: CategoryPage
  searchPage: SearchPage
  productPage: ProductPage
  cartPage: CartPage
  accountPage: AccountPage
  checkoutPage: CheckoutPage
  orderConfirmationPage: OrderConfirmationPage
  notFoundPage: NotFoundPage
}

type DataFixtures = {
  storeApi: StoreApi
  adminApi: AdminApi
  /** Seeded T-Shirt product as returned by the store API (read-only). */
  tShirt: StoreProduct
  /**
   * Factory: creates a new guest cart in the test's country region, adds the
   * given seeded variant, and attaches it to the browser via the cart cookie.
   */
  createGuestCart: (options?: { quantity?: number; size?: string; color?: string }) => Promise<StoreCart>
  /** A freshly registered customer owned by this test. */
  customer: { id: string; email: string; password: string; first_name: string; last_name: string }
  /**
   * A published product created for this test with two Size variants:
   * "S" in stock (inventory not managed) and "M" out of stock (inventory managed,
   * no stock level). Deleted after the test.
   */
  outOfStockProduct: { handle: string; inStockSize: string; outOfStockSize: string }
}

export const test = base.extend<PageObjects & DataFixtures>({
  // Page objects
  storePage: async ({ page }, use) => use(new StorePage(page)),
  categoryPage: async ({ page }, use) => use(new CategoryPage(page)),
  searchPage: async ({ page }, use) => use(new SearchPage(page)),
  productPage: async ({ page }, use) => use(new ProductPage(page)),
  cartPage: async ({ page }, use) => use(new CartPage(page)),
  accountPage: async ({ page }, use) => use(new AccountPage(page)),
  checkoutPage: async ({ page }, use) => use(new CheckoutPage(page)),
  orderConfirmationPage: async ({ page }, use) => use(new OrderConfirmationPage(page)),
  notFoundPage: async ({ page }, use) => use(new NotFoundPage(page)),

  // API clients (no data is written by constructing them)
  storeApi: async ({ request }, use) => use(new StoreApi(request)),
  adminApi: async ({ request }, use) => use(new AdminApi(request)),

  tShirt: async ({ storeApi }, use) => {
    await use(await storeApi.getProductByHandle(seed.tShirt.handle))
  },

  createGuestCart: async ({ storeApi, context, tShirt }, use) => {
    await use(async ({ quantity = 1, size = "M", color = "Black" } = {}) => {
      assertMutationAllowed("create a guest cart")
      const region = await storeApi.getRegionForCountry(env.countryCode)
      const cart = await storeApi.createCart(region.id)
      const variant = storeApi.findVariant(tShirt, { Size: size, Color: color })
      const withItem = await storeApi.addLineItem(cart.id, variant.id, quantity)
      // Same cookie the storefront sets in setCartId(); the browser now owns this cart.
      await context.addCookies([{ name: CART_COOKIE, value: withItem.id, url: env.storefrontUrl }])
      return withItem
    })
  },

  customer: async ({ storeApi }, use) => {
    assertMutationAllowed("register a customer")
    const identity = newCustomerIdentity()
    const created = await storeApi.registerCustomer(identity)
    // No store API deletes a customer; the record stays in the disposable DB.
    await use({ ...identity, id: created.id })
  },

  outOfStockProduct: async ({ adminApi }, use) => {
    assertMutationAllowed("create a product")
    const suffix = uniqueSuffix()
    const salesChannelId = await adminApi.getSalesChannelId(seed.defaultSalesChannel)
    const product = await adminApi.createProduct({
      title: `E2E Stock Product ${suffix}`,
      handle: `e2e-stock-${suffix}`,
      status: "published",
      sales_channels: [{ id: salesChannelId }],
      options: [{ title: "Size", values: ["S", "M"] }],
      variants: [
        {
          title: "S",
          options: { Size: "S" },
          manage_inventory: false,
          prices: [{ currency_code: "eur", amount: 10 }],
        },
        {
          title: "M",
          options: { Size: "M" },
          manage_inventory: true,
          allow_backorder: false,
          prices: [{ currency_code: "eur", amount: 10 }],
        },
      ],
    })
    await use({ handle: product.handle, inStockSize: "S", outOfStockSize: "M" })
    await adminApi.deleteProduct(product.id)
  },
})

export { expect }
