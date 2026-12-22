---
name: nubesdk-widget
description: Reglas estrictas para el widget storefront (nube-sdk-carousel/) ejecutado en Web Worker con NubeSDK. Usar siempre antes de tocar archivos en nube-sdk-carousel/.
---

## Referencias oficiales
- Documentación actualizada en tiempo real: `https://tiendanube.dev/apps.md`
- Índice rápido: `https://tiendanube.dev/llms.txt`

## Reglas críticas del entorno Web Worker
1. **PROHIBIDO** usar `window`, `document`, APIs del DOM, `localStorage` o `sessionStorage`. Usar exclusivamente `AsyncStorageService` del SDK.
2. **PROHIBIDO** usar hooks de React (`useState`, `useEffect`, `useRef`, etc.). Todos los componentes deben ser funciones puras.
3. Toda interacción y estado debe pasar exclusivamente por `nube.getState()`, `nube.render()` y `nube.on()`.
4. Consultar documentación actualizada de `@tiendanube/nube-sdk` mediante **Context7** antes de modificar eventos o ciclo de vida.
5. Mantener el puerto `8080` fijo y verificar build ESM ejecutando `cd nube-sdk-carousel && npm run build` y `npm run lint`.