<div align="center">

# TraceX

**Know every batch of organic food from farm lot to shelf.**

Batch traceability, first-expired-first-out dispatch, quality inspection and public QR provenance pages, with AI helpers that stay inside the rules.

[![CI](https://github.com/Yash-Maithani/TraceX-Smart-Product-Traceability-and-Inventory-Management-System-/actions/workflows/ci.yml/badge.svg)](https://github.com/Yash-Maithani/TraceX-Smart-Product-Traceability-and-Inventory-Management-System-/actions/workflows/ci.yml)
![Java 21](https://img.shields.io/badge/Java-21-informational)
![Spring Boot 3.2](https://img.shields.io/badge/Spring%20Boot-3.2-informational)
![React 18](https://img.shields.io/badge/React-18-informational)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-informational)
![Gemini](https://img.shields.io/badge/AI-Google%20Gemini-informational)

**[Open the live demo](https://tracex-app.onrender.com)** · press **Try the demo** to look around without an account

</div>

![A 30-second tour: the demo sign-in, the dashboard, the AI dispatch summary, Ask TraceX and a public QR trace page](docs/screenshots/showcase/demo.gif)

## Contents

- [Try it](#try-it)
- [What TraceX does](#what-tracex-does)
- [AI features](#ai-features)
- [More screens](#more-screens)
- [How it is built](#how-it-is-built)
- [Running locally](#running-locally)
- [Running tests](#running-tests)
- [Deployment](#deployment)
- [Documentation](#documentation)
- [License](#license)

## Try it

The live demo runs at **[tracex-app.onrender.com](https://tracex-app.onrender.com)**. Press **Try the demo** on the sign-in page, or sign in with:

| Username | Password |
|---|---|
| `demo` | `TraceX-Demo-2026` |

The demo account is read-only. It opens every screen a manager sees (dashboard, batches, dispatch queue, inspections, recalls, messages) and can run the AI dispatch summary and Ask TraceX, but the server refuses any change it asks for. It cannot see the team list or access requests, which hold real people's details.

### Scan a real pack

<img src="docs/screenshots/showcase/sample-qr.png" alt="QR code for a TraceX demo batch of Himalayan rock salt" width="160" align="right">

This is the QR code TraceX printed for a demo batch of Himalayan rock salt. Scan it with your phone camera, or [open the trace page](https://tracex-app.onrender.com/trace/t/65YnbS4l_MkJAPx_GP20hg.3HQfydVjPQTCsZW_LAi--A), to see what a shopper sees: the product, where it came from, when it was packed, how fresh it is, and a way to report a problem. No sign-in needed, and the farmer's name is never shown.

<br clear="right">

Both the site and the API ([health check](https://tracex-api-drmc.onrender.com/actuator/health)) run on Render's free plan, so the first visit after a quiet spell can take up to a minute while the server wakes up.

## What TraceX does

TraceX follows each batch of organic food through four steps:

| Step | Who | What happens |
|---|---|---|
| 1. Farm lot | Factory manager | Records the batch: product, farmer, village, quantity and pack date. TraceX works out the expiry date and gives it a code such as `TX-2026-10-014`. |
| 2. Pack | TraceX | Prints a signed QR code for the pack. |
| 3. Inspect | Quality inspector | Answers an 8-point checklist and gives a PASSED, FLAGGED or FAILED verdict. A failed batch goes on quality hold and cannot ship. |
| 4. Dispatch | Dispatch coordinator | Ships in FEFO order (first expired, first out). Skipping ahead needs a written reason that stays on record. |

Shoppers scan the QR code on the pack to see the product, dates and freshness, without any personal details of the farmer.

![Dashboard](docs/screenshots/showcase/dashboard.png)

Also included:

- **Recall centre:** start a recall for a lot, see every shipment it reached, and the buyers to contact.
- **Bulk CSV import** with row-by-row validation and a downloadable error report.
- **Roles and permissions** for factory managers, inspectors, coordinators, managers, admins and a super admin. Every cell of [`docs/permission-matrix.csv`](docs/permission-matrix.csv) is checked by a test.
- **Live updates** over Server-Sent Events, with notifications, role channels and comments on batches and inspections.
- **Activity log** of who changed what.
- **Account flows:** access requests reviewed by an admin, email activation, password reset and optional Google sign-in.
- Light and dark themes, a keyboard command palette (Ctrl+K), and layouts that work down to phone width.

## AI features

TraceX uses Google Gemini, with NVIDIA as a backup provider. Every AI feature is optional and switched on by an API key; without one, the rule-based parts keep working. Each one is built so the AI can suggest but never decide:

- The dispatch order always comes from the FEFO rules, never from the AI.
- Answers that mention a batch code that does not exist are thrown away.
- Farmer names, buyer names and quantities are never sent to the AI.
- Every AI request is rate-limited per user.

### Dispatch brief with AI summary

The dispatch queue opens with a rule-based brief: what ships next, what is on hold, what is about to expire. **Write AI summary** adds a plain-language summary and patterns the rules cannot see, such as too much stock coming from one village, each with a severity and a recommendation.

![AI dispatch summary](docs/screenshots/showcase/ai-dispatch-brief.png)

### Ask TraceX

Type a question in plain words into the search box (Ctrl+K), such as *"jam batches expiring this month"*. The AI only turns the question into a filter and shows what it searched for. The batches themselves come straight from the database, so the AI cannot make up results.

![Ask TraceX](docs/screenshots/showcase/ai-ask.png)

### Inspection notes assistant

An inspector writes what they checked in their own words. The AI fills in the 8-point checklist, verdict and rating for the inspector to review before saving. TraceX corrects anything that breaks the inspection rules and says what it changed.

![Inspection notes assistant](docs/screenshots/showcase/ai-inspection-draft.png)

### Recall notice writer

When a recall starts, the AI drafts a notice for the buyers who received the stock and a short message for the public QR page. The person starting the recall edits both before anything is saved. If the AI is unavailable, a plain template is used so a recall never waits.

See [docs/setup/api-keys.md](docs/setup/api-keys.md) to get free keys and switch these on.

## More screens

| Dispatch queue | Batch detail |
|---|---|
| ![FEFO dispatch queue](docs/screenshots/showcase/fefo.png) | ![Batch detail](docs/screenshots/after/superadmin-batch-detail-active-1366.png) |
| **Inspections** | **Dark theme** |
| ![Inspections](docs/screenshots/after/superadmin-inspections-1366.png) | ![Dashboard in dark theme](docs/screenshots/after/superadmin-dashboard-dark-1366.png) |

More screens, at desktop and phone widths, are in [`docs/screenshots/after`](docs/screenshots/after/).

## How it is built

```text
Browser (React + TypeScript)
   |  HTTPS + JSON, sign-in token in the Authorization header
   v
Backend (Java 21 + Spring Boot)  --->  Google Gemini / NVIDIA (optional AI)
   |  live updates stream back to the browser (Server-Sent Events)
   v
MongoDB
```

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

## Running locally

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

## Running tests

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

## License

The code is released under the [MIT License](LICENSE), copyright (c) 2026 Yash Maithani. The photos in `frontend/design-assets` are not covered by it: each keeps its own licence (Unsplash, Pexels or Creative Commons), listed with its photographer in [`frontend/design-assets/backdrops.json`](frontend/design-assets/backdrops.json).
