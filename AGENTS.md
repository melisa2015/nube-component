## Development Setup
- `yarn install` – install all workspace dependencies.
- `yarn setup:tiendanube` – configure TiendaNube OAuth credentials (first‑time only).
- Recommended: `docker compose up -d --build` – runs everything in Docker (frontend, widget, backend services).
- Alternative: `yarn dev:all` – starts all services locally in parallel.
- Frontend dev server: `yarn start:frontend` (Vite HMR, port 5173).
- Widget dev server: `cd nube-sdk-carousel && npm run dev` (Vite, port 8080 – fixed).

## Build & Verify
- Full workspace build: `yarn build:production`.
- Pre‑deployment checks: `yarn verify` (includes tests, lint, type‑check, etc.).
- Individual build (frontend): `cd frontend && npm run build` → `dist/`.
- Individual build (widget): `cd nube-sdk-carousel && npm run build` → `dist/main.min.js` (ESM).

## Lint
- Frontend lint: `cd frontend && npm run lint` (ESLint, max‑warnings 0).
- Widget lint: `cd nube-sdk-carousel && npm run lint`.

## Architecture Overview
- Monorepo (Yarn 3.2.2 workspaces) with two packages:
  - **frontend/** – React + Vite admin panel (port 5173). Uses `@nimbus-ds/*` UI components; path alias `@/` → `src/`; i18n via `i18next`.
  - **nube-sdk-carousel/** – React + NubeSDK widget (port 8080). Runs inside a Web Worker; no DOM, no `document`/`window`, no `localStorage`/`sessionStorage`; pure functional components; communicate via `nube.getState()`, `nube.render()`, `nube.on()`.
- Build output for widget must be ESM (`format: 'es'`) → `dist/main.min.js`.
- Backend was migrated; both UI pieces consume the external backend via `VITE_API_BASE_URL`.

## Web Worker Constraints (NubeSDK Widget)
- No `document`, `window`, or any DOM APIs.
- No `localStorage` or `sessionStorage`; use SDK‑provided `AsyncStorageService`.
- No React hooks (`useState`, `useEffect`); components are pure functions.
- Interaction only through `nube` SDK methods.

## Commit Conventions
- Always use the `commits` skill (auto‑enforced).
- Format: `<type>(<scope>): <subject>`
  - **Scopes**: `frontend`, `carousel`
  - **Subject**: Spanish, imperative, lowercase, ≤ 100 characters, no period.
- No AI attribution (e.g., “Co‑Authored‑By”, “Generated with Claude”).

### Atajo: commit + sincronización con repo espejo
- Si el usuario pide **"commitear y sincronizar"**:
  1. Revisá `git status` y `git diff` únicamente de los archivos modificados en la tarea.
  2. Hacé `git add` y `git commit` siguiendo la convención de commits de este archivo (**sin `git push`**).
  3. Ejecutá inmediatamente el skill `sync-mirror-repo` sobre ese commit.

## Environment Variables
- `frontend/.env` – `VITE_API_URL`, `VITE_CLIENT_ID` (set automatically by Docker Compose).
- `nube-sdk-carousel/.env` – `VITE_API_BASE_URL`.

## Database
- PostgreSQL 16; schema applied automatically by Docker Compose on first run.

## Important Gotchas
- Port 8080 for the widget is fixed; changing it breaks the Partner Portal configuration.
- Widget runs in a Web Worker → no DOM access, no localStorage, no React hooks.
- Lint fails on any warning (max‑warnings 0); ensure code is clean before committing.
- Build output must be ESM; non‑ESM builds are rejected by the TiendaNube SDK.