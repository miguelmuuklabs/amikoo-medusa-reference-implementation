import { APIRequestContext, expect } from "@playwright/test"
import { env, requireEnv } from "../../config/env"

/**
 * Thin client for the Medusa store and customer-auth APIs, used for test setup
 * and for reading backend state to compare with the UI. Every request carries
 * the publishable key from E2E_PUBLISHABLE_KEY (the store API rejects calls
 * without it).
 */

export type StoreVariant = {
  id: string
  title: string
  options: { option_id: string; value: string }[]
  manage_inventory?: boolean | null
  allow_backorder?: boolean | null
  inventory_quantity?: number | null
}

export type StoreProduct = {
  id: string
  handle: string
  title: string
  options: { id: string; title: string }[]
  variants: StoreVariant[]
}

export type StoreRegion = {
  id: string
  currency_code: string
  countries: { iso_2: string }[]
}

export type StoreCart = {
  id: string
  customer_id: string | null
  email: string | null
  shipping_address?: AddressInput | null
  items: { id: string; variant_id: string; quantity: number }[]
}

export type AddressInput = {
  first_name: string
  last_name: string
  address_1: string
  postal_code: string
  city: string
  country_code: string
}

export class StoreApi {
  private readonly publishableKey: string

  constructor(private readonly request: APIRequestContext) {
    this.publishableKey = requireEnv("E2E_PUBLISHABLE_KEY")
  }

  private headers(token?: string): Record<string, string> {
    const headers: Record<string, string> = {
      "x-publishable-api-key": this.publishableKey,
    }
    if (token) {
      headers.authorization = `Bearer ${token}`
    }
    return headers
  }

  private url(path: string): string {
    return `${env.backendUrl}${path}`
  }

  async getRegionForCountry(countryCode: string): Promise<StoreRegion> {
    const res = await this.request.get(this.url("/store/regions"), {
      headers: this.headers(),
    })
    expect(res.ok(), `GET /store/regions -> ${res.status()}`).toBeTruthy()
    const { regions } = (await res.json()) as { regions: StoreRegion[] }
    const region = regions.find((r) =>
      r.countries.some((c) => c.iso_2 === countryCode)
    )
    if (!region) {
      throw new Error(`No region serves country "${countryCode}"`)
    }
    return region
  }

  async getProductByHandle(handle: string): Promise<StoreProduct> {
    const res = await this.request.get(this.url("/store/products"), {
      headers: this.headers(),
      params: {
        handle,
        // Same variant ordering and stock fields the storefront requests (lib/data/products.ts).
        fields:
          "id,handle,title,*options,*variants,*variants.options,+variants.inventory_quantity,+variants.manage_inventory,+variants.allow_backorder",
      },
    })
    expect(res.ok(), `GET /store/products?handle=${handle} -> ${res.status()}`).toBeTruthy()
    const { products } = (await res.json()) as { products: StoreProduct[] }
    if (products.length !== 1) {
      throw new Error(`Expected exactly one product with handle "${handle}", got ${products.length}`)
    }
    return products[0]
  }

  /** Finds the variant whose option values match, e.g. { Size: "L", Color: "White" }. */
  findVariant(product: StoreProduct, wanted: Record<string, string>): StoreVariant {
    const optionTitleById = new Map(product.options.map((o) => [o.id, o.title]))
    const variant = product.variants.find((v) =>
      Object.entries(wanted).every(([title, value]) =>
        v.options.some((o) => optionTitleById.get(o.option_id) === title && o.value === value)
      )
    )
    if (!variant) {
      throw new Error(`No variant of ${product.handle} matches ${JSON.stringify(wanted)}`)
    }
    return variant
  }

  /**
   * The variant the product page preselects, per the app's stated rule
   * (product-actions/index.tsx 33-34 with lib/util/inventory.ts): the first
   * in-stock variant, else the first variant.
   */
  defaultVariant(product: StoreProduct): StoreVariant {
    const variant = product.variants.find((v) => this.isInStock(v)) ?? product.variants[0]
    if (!variant) {
      throw new Error(`${product.handle} has no variants`)
    }
    return variant
  }

  /**
   * The storefront's in-stock rule (lib/util/inventory.ts isVariantInStock).
   * Note: variants with equal variant_rank have no defined order, so "first"
   * in this API response may differ from the (cached) list the page renders.
   */
  isInStock(variant: StoreVariant): boolean {
    return !variant.manage_inventory || !!variant.allow_backorder || (variant.inventory_quantity ?? 0) > 0
  }

  async createCart(regionId: string): Promise<StoreCart> {
    const res = await this.request.post(this.url("/store/carts"), {
      headers: this.headers(),
      data: { region_id: regionId },
    })
    expect(res.ok(), `POST /store/carts -> ${res.status()}`).toBeTruthy()
    return ((await res.json()) as { cart: StoreCart }).cart
  }

  async addLineItem(cartId: string, variantId: string, quantity: number): Promise<StoreCart> {
    const res = await this.request.post(this.url(`/store/carts/${cartId}/line-items`), {
      headers: this.headers(),
      data: { variant_id: variantId, quantity },
    })
    expect(res.ok(), `POST line-items -> ${res.status()}`).toBeTruthy()
    return ((await res.json()) as { cart: StoreCart }).cart
  }

  async updateCart(
    cartId: string,
    data: { email?: string; shipping_address?: AddressInput; billing_address?: AddressInput }
  ): Promise<StoreCart> {
    const res = await this.request.post(this.url(`/store/carts/${cartId}`), {
      headers: this.headers(),
      data,
    })
    expect(res.ok(), `POST /store/carts/${cartId} -> ${res.status()}`).toBeTruthy()
    return ((await res.json()) as { cart: StoreCart }).cart
  }

  async getCart(cartId: string): Promise<StoreCart> {
    const res = await this.request.get(this.url(`/store/carts/${cartId}`), {
      headers: this.headers(),
    })
    expect(res.ok(), `GET /store/carts/${cartId} -> ${res.status()}`).toBeTruthy()
    return ((await res.json()) as { cart: StoreCart }).cart
  }

  /**
   * Creates an email/password customer the same way the storefront does:
   * register the auth identity, then create the customer record with that token.
   */
  async registerCustomer(input: {
    email: string
    password: string
    first_name: string
    last_name: string
  }): Promise<{ id: string; email: string }> {
    const reg = await this.request.post(this.url("/auth/customer/emailpass/register"), {
      headers: this.headers(),
      data: { email: input.email, password: input.password },
    })
    expect(reg.ok(), `POST /auth/customer/emailpass/register -> ${reg.status()}`).toBeTruthy()
    const { token } = (await reg.json()) as { token: string }

    const created = await this.request.post(this.url("/store/customers"), {
      headers: this.headers(token),
      data: { email: input.email, first_name: input.first_name, last_name: input.last_name },
    })
    expect(created.ok(), `POST /store/customers -> ${created.status()}`).toBeTruthy()
    const { customer } = (await created.json()) as { customer: { id: string; email: string } }
    return customer
  }
}
