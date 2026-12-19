import { defineConfig, devices } from "@playwright/test"
import { env } from "./qa/e2e/config/env"

/**
 * Playwright configuration for the Medusa DTC storefront E2E suite.
 *
 * Tests live in qa/e2e/tests and are split by tag:
 *  - @readonly  never writes application data; always enabled.
 *  - @mutates   creates carts, customers, orders or products; only enabled
 *               when E2E_ALLOW_DATA_MUTATION=true (use a disposable DB).
 *
 * No webServer is configured: the storefront (8000) and backend (9000) need a
 * PostgreSQL database and are started separately (see qa/e2e/README.md).
 */
const projects = [
  {
    name: "chromium-readonly",
    grep: /@readonly/,
    use: { ...devices["Desktop Chrome"] },
  },
]

if (env.allowDataMutation) {
  projects.push({
    name: "chromium-mutating",
    grep: /@mutates/,
    use: { ...devices["Desktop Chrome"] },
  })
}

export default defineConfig({
  testDir: "./qa/e2e/tests",
  outputDir: "./qa/e2e/test-results",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  // No retries: a failure must be investigated, not masked.
  retries: 0,
  workers: process.env.CI ? 2 : undefined,
  // The storefront runs in Next.js dev mode locally; first compiles are slow.
  timeout: 90_000,
  expect: { timeout: 15_000 },
  reporter: [
    ["list"],
    ["html", { outputFolder: "./qa/e2e/playwright-report", open: "never" }],
    ["json", { outputFile: "./qa/e2e/test-results/results.json" }],
  ],
  use: {
    baseURL: env.storefrontUrl,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    video: "off",
    navigationTimeout: 45_000,
    actionTimeout: 15_000,
  },
  projects,
})
