import { randomBytes, randomUUID } from "node:crypto"
import type { AddressInput } from "../api/store-api"

/**
 * Test data builders. Seeded catalog facts are quoted from
 * apps/backend/src/migration-scripts/initial-data-seed.ts and from the Phase 1
 * observations (qa/benchmark/phase-01/explore/api-observations.txt); they are
 * the expected values, not guesses.
 */
export const seed = {
  tShirt: {
    handle: "t-shirt",
    title: "Medusa T-Shirt",
    sizes: ["S", "M", "L", "XL"],
    colors: ["Black", "White"],
  },
  sweatshirt: { handle: "sweatshirt", title: "Medusa Sweatshirt" },
  /** initial-data-seed.ts line 627. */
  sweatpants: { handle: "sweatpants", title: "Medusa Sweatpants" },
  /** initial-data-seed.ts line 723. */
  shorts: { handle: "shorts", title: "Medusa Shorts" },
  /** Every seeded variant costs 10 EUR (C-obs, api-observations.txt line 9). */
  unitPriceLabel: "€10.00",
  shirtsCategoryHandle: "shirts",
  /** Seeded shipping options, both flat 10 EUR (initial-data-seed.ts 213-272). */
  shippingOptions: ["Standard Shipping", "Express Shipping"],
  shippingPriceLabel: "€10.00",
  /** Title the storefront maps to pp_system_default (lib/constants.tsx). */
  manualPaymentTitle: "Manual Payment",
  defaultSalesChannel: "Default Sales Channel",
} as const

/** Short unique suffix so parallel tests never share data. */
export const uniqueSuffix = (): string => randomUUID().slice(0, 8)

/** Unique, clearly synthetic customer identity. The password is generated per run. */
export function newCustomerIdentity() {
  const suffix = uniqueSuffix()
  return {
    email: `e2e+${suffix}@example.com`,
    password: `E2e-${randomBytes(12).toString("base64url")}`,
    first_name: "Test",
    last_name: `Shopper${suffix}`,
  }
}

/** A valid address in a seeded region country. */
export function newAddress(countryCode: string): AddressInput {
  return {
    first_name: "Test",
    last_name: `Buyer${uniqueSuffix()}`,
    address_1: "1 Test Street",
    postal_code: "1000",
    city: "Testville",
    country_code: countryCode,
  }
}
