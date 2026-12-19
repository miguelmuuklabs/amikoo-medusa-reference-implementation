# Amikoo Testing Factory — Medusa Reference Implementation

A practical implementation of Amikoo Testing Factory on a real-world ecommerce application powered by Medusa, Next.js, PostgreSQL and Playwright.

## Purpose

Demonstrate how specialized QA agents support the software testing lifecycle, from application understanding and test planning to automation, failure analysis, coverage assessment and test migration.

This project provides a reusable environment for engineers who want to explore Amikoo beyond isolated test-generation examples.

## Capabilities demonstrated

- Repository and frontend exploration
- Requirements traceability and test planning
- Playwright automation with TypeScript
- Reusable Page Objects and fixtures
- Local execution and failure evidence
- Test triage and repair
- Assertion-based coverage assessment
- Change impact analysis
- Cypress-to-Playwright migration
- Integrated QA orchestration

## Technology stack

- Medusa DTC Starter
- Next.js
- PostgreSQL 16
- Redis 7
- Docker Compose
- Node.js 24
- pnpm
- Playwright
- Claude Code
- Amikoo Testing Factory v0.1.0

## Getting started

Clone this repository:

```bash
git clone https://github.com/miguelmuuklabs/amikoo-medusa-reference-implementation.git
cd amikoo-medusa-reference-implementation
corepack enable
pnpm install --frozen-lockfile
docker compose up -d
```

Copy the backend environment template:

```bash
cp apps/backend/.env.template apps/backend/.env
```

Configure the local database connection in the backend environment:

```dotenv
DATABASE_URL=postgres://medusa:medusa_local@localhost:5433/medusa_reference
REDIS_URL=redis://localhost:6380
```

Run the database migrations and create a synthetic administrator.
Set a private local password before running the admin creation command.

```bash
cd apps/backend
pnpm exec medusa db:migrate
pnpm exec medusa user -e admin@example.test -p "$LAB_ADMIN_PASSWORD"
pnpm dev
```

Open http://localhost:9000/app and retrieve the publishable API key.

In another terminal, configure the storefront using
apps/storefront/.env.template as a reference. Set the publishable
API key in apps/storefront/.env.local.

Start the storefront:

```bash
cd apps/storefront
pnpm dev
```

The storefront is available at http://localhost:8000.

## Using Amikoo

Clone the Amikoo plugin into a separate directory:

```bash
git clone https://github.com/amikoo-ai/amikoo-testing-factory.git
```

Launch Claude Code from this application's root using the absolute
path of the cloned plugin:

```bash
claude --plugin-dir "/path/to/amikoo-testing-factory"
```

Invoke:

```text
/amikoo:amikoo-setup
```

For the integrated feature workflow:

```text
/amikoo:amikoo-qa
```

Use qa/plans/product-catalog-search.md as the reference feature plan.

## Running the reference tests

```bash
pnpm exec playwright install chromium
pnpm exec playwright test --project chromium-readonly --grep "product-catalog-search:|filter matching nothing"
```

The recommended example is read-only. Tests that modify application
data should only be enabled against a disposable local database.

## Observed integrated workflow results

| Metric | Result |
|---|---:|
| Confirmed acceptance criteria covered | 3/3 |
| Scoped tests passed | 4/4 |
| Stability check executions passed | 9/9 |

These results apply to the product catalog search feature.
The broader suite is included as an exploratory engineering reference,
not as a fully passing release suite.

## Project artifacts

- qa/plans/: feature and E2E test plans
- qa/e2e/tests/: executable Playwright tests
- qa/e2e/pages/: reusable Page Objects
- qa/e2e/fixtures/: test fixtures
- qa/TEST_COVERAGE_MAP.md: assertion-based coverage assessment

No real credentials, database dumps or private execution reports
are included in this repository.

## Upstream project

Based on Medusa DTC Starter, commit 8af0e76.

Original documentation: [Medusa DTC](docs/MEDUSA_UPSTREAM.md)

The original Medusa license is preserved.
