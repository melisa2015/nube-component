---
name: sync-backend-api
description: Verifica rutas, headers, DTOs y respuestas en el repositorio de backend antes de crear o modificar llamadas HTTP en frontend/ o nube-sdk-carousel/.
---

## Protocolo de sincronización con Backend
1. Inspeccionar las rutas, controladores y schemas reales en `../CARPETA_DE_TU_BACKEND/` antes de escribir llamadas `fetch` o `axios`.
2. Verificar coincidencias exactas en:
   - Path del endpoint y método HTTP.
   - Headers de autenticación/tienda (OAuth / tokens de sesión Tiendanube).
   - Nombres y tipos de campos en `request` y `response`.
3. Verificar el uso correcto de variables de entorno: `VITE_API_URL` en `frontend/` y `VITE_API_BASE_URL` en `nube-sdk-carousel/`.
4. Nunca asumir nombres de propiedades si no están confirmados en el backend.