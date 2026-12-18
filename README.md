# TraceX

TraceX is a batch-traceability and FEFO (First Expired, First Out) inventory-management system for organic food production and warehouse operations.
The platform records product batches from farm-level raw-material sourcing through production, quality inspection, and warehouse dispatch.
Consumers scanning a product QR code receive a public provenance and freshness verification page with zero personal data exposure.

[![CI](https://github.com/Yash-Maithani/TraceX-Smart-Product-Traceability-and-Inventory-Management-System-/actions/workflows/ci.yml/badge.svg)](https://github.com/Yash-Maithani/TraceX-Smart-Product-Traceability-and-Inventory-Management-System-/actions/workflows/ci.yml)

**Live demo:** [tracex-app.onrender.com](https://tracex-app.onrender.com) (API at [tracex-api-drmc.onrender.com](https://tracex-api-drmc.onrender.com/actuator/health)). Both run on Render's free plan, so the first request after a quiet spell can take up to a minute while the server wakes up.

### Try it without an account

Press **Try the demo** on the sign-in page, or sign in with:

| Username | Password |
|---|---|
| `demo` | `TraceX-Demo-2026` |

The demo account is read-only. It can open every screen a manager sees (dashboard, batches, dispatch queue, inspections, recalls, messages) but the server refuses any change it asks for, and it cannot see the team list or access requests, which hold real people's details. The public QR trace pages need no sign-in at all.

![TraceX dashboard](docs/screenshots/after/superadmin-dashboard-dark-1366.png)

## Features

- **Batch records:** factory managers record each batch with its product, farmer, village, quantity and pack date. TraceX works out the expiry date and assigns a code such as `TX-2026-10-014`.
- **Quality inspection:** inspectors run an 8-point checklist and give a PASSED, FLAGGED or FAILED verdict. A failed batch goes on quality hold and cannot be dispatched.
- **FEFO dispatch queue:** coordinators ship the batch closest to expiry first. Skipping ahead needs a written reason that is kept on record.
- **Public QR trace page:** every batch gets a signed QR code. Anyone can scan it to see the product, dates and freshness, without the farmer's personal details.
- **Bulk CSV import** with row-by-row validation.
- **Roles and permissions** for factory managers, inspectors, coordinators, managers, admins and a super admin, checked by tests against [`docs/permission-matrix.csv`](docs/permission-matrix.csv).
- **Live updates** over Server-Sent Events, with notifications, role channels and comments on batches and inspections.
- **Account flows:** access requests reviewed by an admin, email activation, password reset, and optional Google sign-in.
- **Optional AI dispatch audit**, switched on by an API key.
- Light and dark themes, keyboard command palette, and layouts that work down to phone width.

## Screenshots

| FEFO dispatch queue | Batch detail |
|---|---|
| ![FEFO dispatch queue](docs/screenshots/after/superadmin-fefo-1366.png) | ![Batch detail](docs/screenshots/after/superadmin-batch-detail-active-1366.png) |
| **Inspections** | **Public home page** |
| ![Inspections](docs/screenshots/after/superadmin-inspections-1366.png) | ![Public home page](docs/screenshots/after/guest-home-1366-light.png) |

More screens, at desktop and phone widths, are in [`docs/screenshots/after`](docs/screenshots/after/).

## Tech Stack

- **Backend**: Java 21, Spring Boot 3.2, Spring Security 6 (stateless JWT + per-request `tokenVersion`), Spring Data MongoDB, Spring Mail, ZXing (QR generation), Springdoc OpenAPI
- **Frontend**: React 18, TypeScript 5, Vite 6, React Router v6, TanStack Query v5, CSS Modules
- **Database**: MongoDB (`tracex_fresh_dev`, `tracex_fresh_test`, `tracex_fresh_e2e`, `tracex_fresh`)
- **Testing**: JUnit 5 & Spring MockMvc (backend), Vitest, Testing Library & `vitest-axe` (frontend unit), Playwright & `@axe-core/playwright` (end-to-end)

New to the project? Read the [Project Guide](docs/project-guide.md) first. It explains what TraceX does, who can do what, how the code is laid out, and the words used in the other documents.

## Prerequisites

- Java 21 JDK (the Maven wrapper `mvnw.cmd` downloads Maven itself)
- Node.js 20 and npm
- MongoDB running locally on `mongodb://localhost:27017` (the backend tests and the dev profile both expect it)
- Windows PowerShell for the helper scripts in `scripts/`

## Running Locally

### Backend (API on port `8081`)

```powershell
cd backend
.\mvnw.cmd spring-boot:run "-Dspring-boot.run.profiles=dev"
```

The `dev` profile must be named explicitly. With no profile set, the backend applies production rules and refuses to start without real secrets (`JWT_SECRET`, `TRACE_TOKEN_SECRET`, `FRONTEND_URL`, `PUBLIC_TRACE_BASE_URL`). The Docker image sets `SPRING_PROFILES_ACTIVE=prod`.

### Frontend (Vite dev server on port `5174`)

```powershell
cd frontend
npm install
npm run dev
```

## Environment Variables (Names Only)

### Backend (`backend/.env.example`)

- `SPRING_PROFILES_ACTIVE`
- `SERVER_PORT`
- `SPRING_DATA_MONGODB_URI`
- `JWT_SECRET`
- `JWT_EXPIRATION_SECONDS`
- `TRACE_TOKEN_SECRET`
- `PUBLIC_TRACE_BASE_URL`
- `FRONTEND_URL`
- `BUSINESS_TIME_ZONE`
- `SEED_ENABLED`
- `SEED_DEFAULT_PASSWORD`
- `MAIL_HOST`
- `MAIL_PORT`
- `MAIL_USERNAME`
- `MAIL_PASSWORD`
- `MAIL_FROM`
- `GOOGLE_CLIENT_ID`
- `GEMINI_API_KEY`
- `DEMO_PASSWORD` (password of the public read-only `demo` account; the `prod` and `dev` profiles default to `TraceX-Demo-2026`, and setting it empty turns the account off)
- `NVIDIA_API_KEY`

The AI dispatch audit and Google sign-in stay hidden until their keys are set. See [docs/setup/api-keys.md](docs/setup/api-keys.md) for how to get the keys for free and where to put them. Never commit a `.env` file.

### Frontend (`frontend/.env.example`)

- `VITE_API_BASE_URL`
- `VITE_PUBLIC_TRACE_BASE_URL`
- `VITE_GOOGLE_CLIENT_ID`

## Running Tests

### Backend Test Suite

```powershell
cd backend
.\mvnw.cmd test
```

### Frontend Static Checks & Unit Tests

```powershell
cd frontend
npm run typecheck
npm run lint
npm run check:banned
npm run check:api-drift
npm run check:permissions-drift
npx vitest run
```

### End-to-End Tests (Playwright)

```powershell
cd frontend
npx playwright test
```

Before running the browser tests, build the backend jar (`.\mvnw.cmd clean verify` in `backend`), stop any dev server on port `5174`, run `scripts\e2e-reset.ps1`, and start the backend with `java -jar target/tracex-backend-1.0.0-SNAPSHOT.jar --spring.profiles.active=e2e` from `backend`.

## Deployment

The live demo is deployed from [`render.yaml`](render.yaml), a Render Blueprint: the backend runs as a Docker web service, the frontend as a static site, and the data lives in a free MongoDB Atlas cluster. Secrets are entered in the Render dashboard and are never stored in the repository. See the [deployment runbook](docs/deployment-runbook.md) for setting the first super admin in production.

Every push to `main` runs the [CI workflow](.github/workflows/ci.yml): backend tests with coverage, then frontend type checks, lint and unit tests.

## Documentation

- [Project Guide (`docs/project-guide.md`)](docs/project-guide.md): start here
- [Deployment Runbook (`docs/deployment-runbook.md`)](docs/deployment-runbook.md)
- [API Key Setup (`docs/setup/api-keys.md`)](docs/setup/api-keys.md)
- [System Specification (`SPEC.md`)](SPEC.md)
- [Design System (`DESIGN.md`)](DESIGN.md): colours, type, components and copy rules for the UI
- UI/UX redesign evidence: [audit](docs/06-ui/AUDIT.md), [research](docs/06-ui/RESEARCH.md), [imagery](docs/06-ui/IMAGERY.md), [before](docs/screenshots/before/) and [after](docs/screenshots/after/) screenshots
- [Project Progress & Verification Log (`PROGRESS.md`)](PROGRESS.md)
- [Permission Matrix (`docs/permission-matrix.csv`)](docs/permission-matrix.csv)
- Historical, from before the rebuild (describe the old Node app, not this code): [`docs/BRIEF.md`](docs/BRIEF.md), [`docs/HANDOFF.md`](docs/HANDOFF.md)