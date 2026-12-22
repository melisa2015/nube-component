---
name: commit-local
description: Reglas estrictas para hacer commit local sin push ni sincronización.
---

## Reglas de commit local
1. Revisar `git status` y hacer `git add` selectivo solo de los archivos de la tarea actual.
2. Formato `<type>(<scope>): <subject>` (scopes: `frontend`, `carousel`, `repo`), en español, imperativo, minúsculas, ≤ 100 caracteres, sin punto final y sin atribución de IA.
3. Solo `git commit` local en este repo (**sin `git push`** y **sin `sync-mirror-repo`**).
4. Mostrar `git log -1 --oneline` al terminar.