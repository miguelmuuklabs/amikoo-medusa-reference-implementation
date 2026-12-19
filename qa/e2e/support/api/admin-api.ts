import { APIRequestContext, expect } from "@playwright/test"
import { env, requireEnv } from "../../config/env"

/**
 * Minimal Medusa admin API client for creating test-owned catalog data.
 * Credentials come only from E2E_ADMIN_EMAIL / E2E_ADMIN_PASSWORD.
 * Every product it creates is deleted again by the fixture that requested it.
 */
export class AdminApi {
  private token?: string

  constructor(private readonly request: APIRequestContext) {}

  private url(path: string): string {
    return `${env.backendUrl}${path}`
  }

  private async authHeaders(): Promise<Record<string, string>> {
    if (!this.token) {
      const res = await this.request.post(this.url("/auth/user/emailpass"), {
        data: {
          email: requireEnv("E2E_ADMIN_EMAIL"),
          password: requireEnv("E2E_ADMIN_PASSWORD"),
        },
      })
      expect(res.ok(), `admin login -> ${res.status()}`).toBeTruthy()
      this.token = ((await res.json()) as { token: string }).token
    }
    return { authorization: `Bearer ${this.token}` }
  }

  async getSalesChannelId(name: string): Promise<string> {
    const res = await this.request.get(this.url("/admin/sales-channels"), {
      headers: await this.authHeaders(),
      params: { name },
    })
    expect(res.ok(), `GET /admin/sales-channels -> ${res.status()}`).toBeTruthy()
    const { sales_channels } = (await res.json()) as { sales_channels: { id: string }[] }
    if (sales_channels.length !== 1) {
      throw new Error(`Expected one sales channel named "${name}", got ${sales_channels.length}`)
    }
    return sales_channels[0].id
  }

  /** Creates a published product; returns its id and handle. */
  async createProduct(body: Record<string, unknown>): Promise<{ id: string; handle: string }> {
    const res = await this.request.post(this.url("/admin/products"), {
      headers: await this.authHeaders(),
      data: body,
    })
    expect(res.ok(), `POST /admin/products -> ${res.status()} ${await res.text()}`).toBeTruthy()
    const { product } = (await res.json()) as { product: { id: string; handle: string } }
    return product
  }

  async deleteProduct(id: string): Promise<void> {
    const res = await this.request.delete(this.url(`/admin/products/${id}`), {
      headers: await this.authHeaders(),
    })
    expect(res.ok(), `DELETE /admin/products/${id} -> ${res.status()}`).toBeTruthy()
  }
}
