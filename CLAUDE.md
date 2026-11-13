# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Yarn 3.2.2 workspaces monorepo with two packages for a TiendaNube carousel/banner app with product recommendations from BrainDW:

- **`frontend/`** — React + Vite admin panel (port 5173). Store owners configure carousel/banner settings.
- **`nube-sdk-carousel/`** — React + NubeSDK widget (port 8080). Runs in a Web Worker inside TiendaNube storefronts.

## Commands

### Local Development

```bash
# First-time setup
yarn install
yarn setup:tiendanube        # configure TiendaNube OAuth credentials

# Recommended: run via Docker Compose
docker compose up -d --build

# Or run locally (all in parallel)
yarn dev:all

# Individual services
yarn start:frontend          # Vite HMR dev server (port 5173)
cd nube-sdk-carousel && npm run dev   # Vite dev server (port 8080 — FIXED, must match Partner Portal)
```

### Build

```bash
yarn build:production        # full workspace build
yarn verify                  # pre-deployment checks

# Individual
cd frontend && npm run build             # Vite → dist/
cd nube-sdk-carousel && npm run build    # ESM → dist/main.min.js
```

### Lint

```bash
cd frontend && npm run lint              # ESLint, max-warnings: 0
cd nube-sdk-carousel && npm run lint
```

## Architecture

### How the pieces connect

```
(The backend was migrated to another repository and technology. The widget and admin panel now consume the external backend via `VITE_API_BASE_URL`.)

- The widget and admin panel consume the external backend via `VITE_API_BASE_URL`.
- BrainDW provides product recommendations; TiendaNube provides product details.
- PostgreSQL stores slider/banner settings, analytics, and metrics.

### NubeSDK Widget (`nube-sdk-carousel/src/`)

**Runs inside a Web Worker.** This means:
- No `document`, `window`, or DOM APIs.
- No `localStorage` / `sessionStorage` — use `AsyncStorageService` (SDK-provided).
- No React hooks (`useState`, `useEffect`) — components are pure functional.
- Communicate via `nube.getState()`, `nube.render()`, `nube.on()`.

Entry point: `src/main.tsx` exports `App(nube: NubeSDK)`. The SDK calls this on load.

Build output MUST be ESM (`format: 'es'`) — required by TiendaNube SDK. Output file: `dist/main.min.js`.

Port 8080 is fixed — changing it breaks the Partner Portal app configuration.

### Frontend (`frontend/src/`)

Standard React + Vite SPA. Uses `@nimbus-ds/*` (Nuvemshop design system) for all UI components — don't create custom buttons, inputs, or layout primitives if a Nimbus component exists.

Path alias: `@/` → `src/`

i18n: `i18next` with language detector (ES / EN / PT). Translation files in `src/i18n/`.

## Commit Convention

**Always use the `commits` skill** — it is auto-enforced in this repo.

Format: `<type>(<scope>): <subject>`

- **Scopes**: `frontend`, `carousel`
- **Subject**: Spanish, imperative, lowercase, ≤100 chars, no period
- **No AI attribution**: no "Co-Authored-By", no "Generated with Claude"

```
feat(carousel): agregar soporte de banner dinámico en checkout
fix(frontend): corregir origen de BrainDW por tienda
perf(carousel): paralelizar llamadas de tracking por slider
```

## Environment Variables

| File | Key vars |
|------|----------|
| `frontend/.env` | `VITE_API_URL`, `VITE_CLIENT_ID` (set automatically in docker-compose) |
| `nube-sdk-carousel/.env` | `VITE_API_BASE_URL` |

## Database

PostgreSQL 16. Schema is applied automatically by Docker Compose on first run.

## Key Integration Points

- **BrainDW API**: recommendation engine
- **TiendaNube Product API**: product details
- **LGPD Webhooks**: store/customer redact and data_request (mandatory for App Store compliance)
