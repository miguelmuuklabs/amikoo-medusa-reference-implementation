import fs from "node:fs"
import path from "node:path"

/**
 * Environment configuration for the E2E suite.
 *
 * Values come from process environment variables. For local convenience an
 * optional, git-ignored `qa/e2e/.env.e2e` file is loaded first (see
 * `.env.e2e.example` for the variable names). No credential or key has a
 * default value: fixtures that need one fail with a clear message instead.
 */
const localEnvFile = path.resolve(__dirname, "..", ".env.e2e")
if (fs.existsSync(localEnvFile)) {
  // Node >= 20.12 built-in loader; does not override variables already set.
  process.loadEnvFile(localEnvFile)
}

const trimSlash = (url: string) => url.replace(/\/+$/, "")

export const env = {
  /** Storefront origin (Next.js). */
  storefrontUrl: trimSlash(process.env.E2E_BASE_URL ?? "http://localhost:8000"),
  /** Medusa backend origin (store, auth and admin APIs). */
  backendUrl: trimSlash(process.env.E2E_BACKEND_URL ?? "http://localhost:9000"),
  /** Country prefix used for storefront paths; dk is the seeded default. */
  countryCode: (process.env.E2E_COUNTRY_CODE ?? "dk").toLowerCase(),
  /**
   * Gate for tests tagged @mutates (they create carts, customers, orders or
   * products). Off by default so a plain run never writes to a shared DB.
   */
  allowDataMutation: process.env.E2E_ALLOW_DATA_MUTATION === "true",
} as const

/** Reads a required secret or key at the moment a fixture needs it. */
export function requireEnv(name: string): string {
  const value = process.env[name]
  if (!value) {
    throw new Error(
      `Environment variable ${name} is required for this test. ` +
        "Set it in the shell or in qa/e2e/.env.e2e (see .env.e2e.example)."
    )
  }
  return value
}

/** Guard used by every data-creating fixture, in addition to the project split. */
export function assertMutationAllowed(what: string): void {
  if (!env.allowDataMutation) {
    throw new Error(
      `Refusing to ${what}: set E2E_ALLOW_DATA_MUTATION=true, and only against a disposable environment.`
    )
  }
}
