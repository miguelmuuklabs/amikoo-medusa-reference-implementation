# Amikoo Testing Factory
## Real-world reference implementation with Medusa DTC

A practical exploration of agentic quality engineering using
[Amikoo Testing Factory](https://github.com/amikoo-ai/amikoo-testing-factory)
on a real-world, full-stack ecommerce application.

This reference implementation demonstrates how specialized QA agents
can transform application context into executable tests, actionable
failure evidence, traceable coverage and informed engineering decisions.

Rather than focusing exclusively on test generation, the project
explores the complete software testing lifecycle.

---

## 1. From test automation to a Software Testing Factory

Traditional test automation focuses on implementing and executing tests.

A Testing Factory extends that process by connecting application
understanding, requirements, risk analysis, test design, execution,
failure investigation and verification.

```mermaid
flowchart LR
    A[Application Context] --> B[Requirements and Risk]
    B --> C[Test Design]
    C --> D[Automation]
    D --> E[Execution]
    E --> F[Evidence and Triage]
    F --> G[Coverage and Confidence]
    G --> H[Engineering Decisions]
    F -. Feedback .-> C
    H -. New Context .-> A
```

Amikoo provides specialized agents, skills and reusable execution
scripts that support these engineering activities.

The objective is not to eliminate human judgment, but to provide
structured evidence that helps engineers decide what should be tested,
what can be trusted and what requires further investigation.

---

## 2. Reference application

The selected application is Medusa DTC Starter, a full-stack
ecommerce project with a Next.js storefront and a Medusa backend.

The reference environment includes real application routes,
persistent data, API interactions and interconnected business flows.

```mermaid
flowchart TD
    U[Shopper] --> S[Next.js Storefront :8000]
    S --> B[Medusa Backend :9000]
    B --> P[(PostgreSQL 16)]
    R[(Redis 7)]
    Q[Playwright Test Suite] --> S
    Q --> B
    A[Amikoo Testing Factory] --> Q
    A --> E[Local Evidence and Reports]
    subgraph Local infrastructure
        P
        R
    end
```

### Application domains explored

| Domain | Testing scope |
|---|---|
| Product catalog | Listing, categories, search and filtering |
| Product details | Product variants, availability and selection |
| Shopping cart | Add, remove, quantities and totals |
| Customer accounts | Registration, authentication and protected routes |
| Checkout | Address, delivery, payment and order confirmation |
| Order management | Confirmation and order-related behavior |

The application runs locally using synthetic data and disposable
infrastructure.

---

## 3. Amikoo agent architecture

Each specialized agent addresses a distinct quality engineering
responsibility. The orchestration skill coordinates the core QA stages
and includes checkpoints for human decisions.

```mermaid
flowchart TD
    U[QA Engineer] --> O[amikoo-qa]
    O --> M[Repository Mapping]
    M --> C[Coverage Analysis]
    C --> D[Test Designer]
    D --> H{Criteria Approved?}
    H -->|Confirm| W[Test Implementation]
    H -->|Revise| D
    W --> R[Playwright Runner]
    R --> F{Failures?}
    F -->|Yes| T[Test Fixer and Triage]
    T --> E[Failure Evidence]
    E --> P[Failure Report]
    F -->|No| V[Coverage Reassessment]
    P --> V
    V --> Q[Verified Results]

    X[Exploration and Frontend Mapping] -. Provides context .-> M
    Y[Test Audit and Change Impact] -. Supports decisions .-> Q
    Z[Test Migration] -. Reuses automation foundation .-> R
```

### Specialized agents

| Agent | Responsibility |
|---|---|
| amikoo-repo-mapper | Understand application architecture and repository structure |
| amikoo-fe-mapper | Map frontend features and user-facing workflows |
| amikoo-explorer | Explore the running application and verify UI behavior |
| amikoo-coverage-auditor | Connect requirements with test assertions and identify gaps |
| amikoo-test-designer | Build test plans and implement automation |
| amikoo-test-fixer | Investigate failures and repair test defects |
| amikoo-failure-reporter | Organize failure findings into actionable reports |
| amikoo-test-auditor | Evaluate assertion strength and automation practices |
| amikoo-impact-analyzer | Identify regression risks associated with changes |
| amikoo-test-migrator | Convert existing test suites while preserving intent |

These agents can be used independently. The core integrated QA
pipeline does not automatically invoke every specialized agent for
every feature.

---

## 4. Engineering workflow demonstrated

The reference implementation was developed through eight engineering
phases.

| Phase | Activity | Observed outcome |
|---|---|---|
| 1 | Context engineering and exploration | Application maps, 98 draft criteria, 117 planned scenarios and risk analysis |
| 2 | Test design and implementation | 20 selected behavior scenarios expanded into 29 discovered Playwright tests |
| 3 | Test execution | Browser-based execution against the local application with separate run evidence |
| 4 | Failure analysis and repair | Evidence-based investigation, reviewed locator and expectation repair, and targeted re-execution |
| 5 | Coverage and test audit | Assertion-level coverage assessment and identification of automation gaps |
| 6 | Change impact analysis | Static analysis of the order-card date-rendering change and associated missing regression coverage |
| 7 | Test migration | Three Cypress cases converted to Playwright while preserving their original expectations |
| 8 | Integrated QA workflow | Confirmed catalog-search criteria, implementation, execution and final coverage reassessment |

The eight phases describe the reference implementation activities,
not the literal internal stage numbering of the amikoo-qa skill.

---

## 5. What Amikoo brings to quality engineering

### Context-aware test generation

Repository mapping and live exploration establish the application
context before automation is implemented.

During implementation, exploration identified nine selector
differences between the initial plan and the running application.
The verified selectors were incorporated into the tests.

### Structured requirements and traceability

Acceptance criteria, test plans and coverage assessments provide
a shared context across engineering activities.

The catalog-search example links each confirmed requirement to
specific executable assertions rather than relying on test counts alone.

### Evidence-driven failure investigation

The runner can capture local failure artifacts, including screenshots,
DOM information, locator details, console errors and failed requests.

In this implementation, failure evidence supported investigation
of product variant selection. A reviewed test repair was validated
through isolated execution and repeated runs.

An unsuccessful checkout timing adjustment was reverted instead
of treating an unstable repair as successful.

### Quality beyond execution results

The coverage and audit activities examine what the tests actually
verify.

For example, the change-impact investigation identified missing
automated coverage for the order-card rendering behavior.

This illustrates why a passing test suite alone is not sufficient
evidence that every affected business behavior is protected.

### Test migration with intent preservation

The migration workflow translated three Cypress cases into Playwright.

Two passed in the recorded migration execution. The empty-cart case
retained its original expectation and was identified as requiring
a decision rather than silently changing the assertion.

### Human-guided orchestration

The integrated workflow introduces checkpoints where acceptance
criteria or repair decisions require confirmation.

This provides a practical balance between agent automation,
engineering control and accountable verification.

---

## 6. Integrated QA demonstration

The final feature-level demonstration focused on product catalog search.

### Confirmed acceptance criteria

| ID | Expected behavior |
|---|---|
| AC-SRCH-01 | Searching by an existing keyword shows matching products only |
| AC-SRCH-02 | A nonmatching keyword displays the empty-state message |
| AC-SRCH-03 | Clearing the search restores the product listing |

The pipeline identified existing coverage, reused one previously
implemented test and generated three additional tests.

### Recorded results

| Metric | Result |
|---|---:|
| Confirmed acceptance criteria covered | 3/3 |
| New tests implemented | 3 |
| Existing tests reused | 1 |
| Final scoped execution | 4/4 passed |
| Repeated executions of the new tests | 9/9 passed |
| Final scoped failures | 0 |
| Final scoped flaky results | 0 |
| Application source changes required | 0 |

These results correspond specifically to the approved catalog-search
feature. They do not represent the pass rate or total coverage of
the entire application.

### Acceptance criteria and source

- [Confirmed feature test plan](qa/plans/product-catalog-search.md)
- [Product catalog search tests](qa/e2e/tests/product-catalog-search.spec.ts)
- [Existing catalog tests](qa/e2e/tests/catalog.spec.ts)
- [Assertion-level coverage map](qa/TEST_COVERAGE_MAP.md)

---

## 7. Automation architecture

The reference suite uses Playwright with TypeScript, reusable Page
Objects, composable fixtures and API helpers.

```text
qa/
├── plans/
│   ├── medusa-dtc-e2e.md
│   └── product-catalog-search.md
├── TEST_COVERAGE_MAP.md
└── e2e/
    ├── config/
    ├── fixtures/
    ├── pages/
    ├── support/
    │   ├── api/
    │   └── data/
    ├── tests/
    │   ├── catalog.spec.ts
    │   ├── product-variants.spec.ts
    │   ├── cart.spec.ts
    │   ├── customer-account.spec.ts
    │   ├── checkout.spec.ts
    │   ├── product-catalog-search.spec.ts
    │   └── migration/
    └── tsconfig.json
```

### Engineering practices

- Explicit browser scopes and test tags.
- Synthetic and dynamically generated test data.
- Read-only execution enabled by default.
- Explicit opt-in for tests that modify application data.
- Reusable API clients and Page Objects.
- Web-first assertions and failure evidence.
- No automatic retries in the reference configuration.
- Environment-based credential management.

---

## 8. Technology stack

| Component | Reference environment |
|---|---|
| Application | Medusa DTC Starter / Medusa 2.25.0 |
| Frontend | Next.js and React |
| Backend | Medusa |
| Database | PostgreSQL 16 |
| Local infrastructure | Docker Compose and Redis 7 |
| Runtime | Node.js 24.24.0 |
| Package manager | pnpm 10.11.1 |
| Test automation | Playwright 1.66.1 and TypeScript |
| AI coding environment | Claude Code |
| Testing Factory | Amikoo v0.1.0 |
| Reference operating system | Windows 11 |

---

## 9. Reproduce the reference implementation

### Prerequisites

Install Git, Node.js 24, Docker Desktop and Claude Code.
Make sure Docker is running.

### Step 1 — Clone the repository

```bash
git clone https://github.com/miguelmuuklabs/amikoo-medusa-reference-implementation.git
cd amikoo-medusa-reference-implementation
corepack enable
pnpm install --frozen-lockfile
```

### Step 2 — Start the local infrastructure

```bash
docker compose up -d
docker compose ps
```

### Step 3 — Configure the backend

```bash
cp apps/backend/.env.template apps/backend/.env
```

Set the following values in apps/backend/.env, retaining the
other required template settings:

```dotenv
DATABASE_URL=postgres://medusa:medusa_local@localhost:5433/medusa_reference
REDIS_URL=redis://localhost:6380
```

The database credentials are local demonstration defaults.
Use unique local JWT and cookie secrets. Do not reuse production
credentials.

Run the migrations:

```bash
cd apps/backend
pnpm exec medusa db:migrate
```

Set a private local administrator password:

```bash
read -rsp "Local admin password: " LAB_ADMIN_PASSWORD
echo
pnpm exec medusa user -e admin@example.test -p "$LAB_ADMIN_PASSWORD"
unset LAB_ADMIN_PASSWORD
pnpm dev
```

The backend administration panel is available at:

http://localhost:9000/app

Log in and retrieve or create a publishable API key associated
with the seeded sales channel.

### Step 4 — Start the storefront

Open another terminal at the repository root:

```bash
cp apps/storefront/.env.template apps/storefront/.env.local
```

Configure apps/storefront/.env.local:

```dotenv
NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY=YOUR_LOCAL_PUBLISHABLE_KEY
NEXT_PUBLIC_MEDUSA_BACKEND_URL=http://localhost:9000
NEXT_PUBLIC_DEFAULT_REGION=dk
NEXT_PUBLIC_BASE_URL=http://localhost:8000
```

Start the storefront:

```bash
cd apps/storefront
pnpm dev
```

Open the reference catalog:

http://localhost:8000/dk/store

### Step 5 — Prepare Playwright

From the repository root:

```bash
pnpm exec playwright install chromium
cp qa/e2e/.env.e2e.example qa/e2e/.env.e2e
```

Keep E2E_ALLOW_DATA_MUTATION=false for the reference workflow.

Broader tests may require the local Store API publishable key and
synthetic administrator credentials.

### Step 6 — Load Amikoo

From the application repository root, clone the plugin into a
separate sibling directory:

```bash
git clone https://github.com/amikoo-ai/amikoo-testing-factory.git ../amikoo-plugin-reference
git -C ../amikoo-plugin-reference checkout --detach 2af38a4
```

For Windows Git Bash:

```bash
export AMIKOO_PLUGIN_ROOT="$(cd ../amikoo-plugin-reference && pwd -W)"
```

For macOS or Linux:

```bash
export AMIKOO_PLUGIN_ROOT="$(cd ../amikoo-plugin-reference && pwd -P)"
```

Launch Claude Code:

```bash
claude --plugin-dir "$AMIKOO_PLUGIN_ROOT"
```

Check the project environment:

```text
/amikoo:amikoo-setup
```

### Step 7 — Run the integrated QA workflow

```text
/amikoo:amikoo-qa
```

Suggested scope:

```text
Run the integrated QA pipeline for product-catalog-search
on http://localhost:8000/dk/store.

Use the confirmed plan in qa/plans/product-catalog-search.md.
Reuse existing tests where appropriate.
Keep the workflow read-only.
Do not modify application source code.
Execute only the feature scope and update the coverage map.
Preserve local execution evidence.
```

### Step 8 — Execute the scoped regression suite

To run the same four tests through the Amikoo runner:

```bash
node "$AMIKOO_PLUGIN_ROOT/skills/amikoo-run-tests/scripts/run.mjs" \
  --project chromium-readonly \
  --grep "product-catalog-search:|filter matching nothing" \
  --replace-reporters
```

Execution artifacts are written to .amikoo/runs/.

The commands reconstruct the recorded reference environment.
The published application has not been independently re-executed
after preparing this repository.

---

## 10. Why this reference implementation exists

This project provides a concrete starting point for engineering teams
exploring agentic quality engineering.

It demonstrates how a Testing Factory can connect application context,
specialized agents, executable verification and human review within
an existing engineering stack.

The reference is intentionally designed to be extended with additional
features, regression scenarios, coverage investigations and CI/CD
integration.

It is an applied example of the Amikoo workflow, rather than a
replacement for the official plugin.

## Credits

- [Amikoo Testing Factory](https://github.com/amikoo-ai/amikoo-testing-factory)
- [Medusa DTC Starter](https://github.com/medusajs/dtc-starter)
- Reference implementation and engineering validation: **Miguel Macias**

The original Medusa source, copyright notices and license are retained.

[Original Medusa documentation](docs/MEDUSA_UPSTREAM.md)

No real credentials, database dumps or private execution reports
are included.
