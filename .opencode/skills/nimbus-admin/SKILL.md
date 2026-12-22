---
name: nimbus-admin
description: Estándares para desarrollar pantallas y componentes en el panel admin (frontend/) usando @nimbus-ds/* e i18next. Usar siempre antes de tocar archivos dentro de frontend/.
---

## Referencias oficiales
- Documentación actualizada en tiempo real: `https://tiendanube.dev/apps.md`
- Índice rápido: `https://tiendanube.dev/llms.txt`

## Reglas para `frontend/`
1. Consultar documentación vigente de `@nimbus-ds/*` vía **Context7** antes de importar o usar componentes nuevos para confirmar props actuales.
2. Usar componentes y tokens de diseño de `@nimbus-ds/*`; evitar CSS inline o librerías de UI externas.
3. Todo texto visible para el usuario debe pasar por `i18next` (no dejar strings hardcodeados en JSX).
4. Respetar el alias `@/` hacia `frontend/src/`.
5. Antes de dar por terminada la tarea, ejecutar `cd frontend && npm run lint` (tolerancia 0 warnings).
