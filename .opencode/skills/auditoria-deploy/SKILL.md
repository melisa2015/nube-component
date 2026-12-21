---
name: auditoria-deploy
description: Audita seguridad, variables de entorno, contratos con backend y ejecuta las verificaciones de build/lint antes de un commit o despliegue. Usar cuando el usuario pida auditar, revisar o preparar para producción.
---

## Pasos de auditoría (ejecutar en orden)
1. **Validación automática del monorepo:**
   - Ejecutar `yarn verify` (tests, lint con 0 warnings y type-check). Si falla algo, detenerse y reportarlo.
2. **Seguridad y variables de entorno:**
   - Revisar `frontend/` y `nube-sdk-carousel/` buscando secretos, tokens o URLs `localhost` / `127.0.0.1` hardcodeadas.
   - Verificar que las llamadas apunten exclusivamente a `VITE_API_URL` (en `frontend/`) y `VITE_API_BASE_URL` (en `nube-sdk-carousel/`), sin exponer claves privadas del backend.
3. **Reglas críticas de Tiendanube:**
   - En `nube-sdk-carousel/`: confirmar cero uso de `window`, `document`, `localStorage` o hooks de React, y verificar que el build genere `dist/main.min.js` en formato ESM.
   - En `frontend/`: confirmar que no queden textos visibles fuera de `i18next`.
4. **Coherencia con Backend:**
   - Verificar que los endpoints consumidos existan y coincidan con `../deploy-shopify-tiendanube/shopify-tn/`.

## Formato de salida
Entregar un reporte breve separado por **Crítico**, **Advertencia** y **OK**, indicando archivo y línea exacta antes de modificar código.