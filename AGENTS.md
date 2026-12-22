## Documentación oficial de Tiendanube (tiempo real)
- Ante dudas sobre Nube SDK, Admin Panel, Nimbus o Admin API, consultar la versión Markdown de `https://tiendanube.dev` en lugar de adivinar.
- Índice general ligero: `https://tiendanube.dev/llms.txt`
- Índices por área: `https://tiendanube.dev/apps.md` (Apps / Nube SDK / Admin Panel) y `https://tiendanube.dev/api.md` (Admin API 2025-03).
- Páginas puntuales: agregar `.md` al final de la URL (ej. `https://tiendanube.dev/apps/nube-sdk/overview.md`). Si un link interno empieza con `/`, resolverlo con `https://tiendanube.dev`.
- Priorizar leer `.md` específicos en lugar de descargar el portal completo para ahorrar tokens.

## Commit Conventions
- Always use the `commits` skill (auto‑enforced).
- Usá también la skill `commit-local` para asegurar staging selectivo y commit local independiente.
- Format: `<type>(<scope>): <subject>`
  - **Scopes**: `frontend`, `carousel`, `repo`
  - **Subject**: Spanish, imperative, lowercase, ≤ 100 characters, no period.
- No AI attribution (e.g., “Co‑Authored‑By”, “Generated with Claude”).
- **Flujo por defecto (independiente):** Cuando el usuario pida **"hacer commit"**, **"commitear"** o crear un commit en este repositorio, ejecutá **únicamente** `git add` + `git commit` local en `render-proyecto-frontend` (**sin `git push`** y **sin ejecutar `sync-mirror-repo`**).
- **Sincronización manual bajo demanda:** El skill `sync-mirror-repo` **NO** se ejecuta automáticamente tras un commit. Solo debe ejecutarse cuando el usuario lo pida de forma explícita en la conversación (por ejemplo: **"sincronizar al repo espejo"**, **"ejecutar sync-mirror-repo"** o el atajo **"commitear y sincronizar"**).

### Atajo explícito: commit + sincronización con repo espejo
- Únicamente si el usuario escribe exactamente **"commitear y sincronizar"**:
  1. Revisá `git status` y `git diff` únicamente de los archivos modificados en la tarea.
  2. Hacé `git add` y `git commit` siguiendo la convención de commits de este archivo (**sin `git push`**).
  3. Ejecutá inmediatamente el skill `sync-mirror-repo` sobre ese commit.