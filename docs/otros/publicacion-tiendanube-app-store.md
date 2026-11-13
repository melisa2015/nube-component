# Publicar BrainDW Carousel en la Tienda de Aplicaciones de TiendaNube

Investigado el 2026-08-11 contra la documentación pública de TiendaNube/Nuvemshop (DevHub, GitHub NubeSDK, ayuda.tiendanube.com) y cruzado contra el estado real del código en este repo (branch `nube-component-current-v1`). Todo lo marcado con ⚠️ o ❌ es una brecha confirmada leyendo el código, no una suposición.

## 🚨 Lo urgente primero

**A partir del 30 de agosto de 2026, las apps que no estén construidas con NubeSDK dejan de poder recibir instalaciones nuevas.** Hoy es 11 de agosto — quedan **~19 días**. La homologación además ya exige (desde el 5 de junio de 2026) validación de uso del SDK para *cualquier* solicitud nueva.

Esto les toca de cerca porque el repo todavía mantiene **dos implementaciones del widget en paralelo**:
- `api/public/slider-widget.js` — JavaScript tradicional, **no es NubeSDK**, cae dentro de la deprecación.
- `nube-sdk-carousel/` — sí usa NubeSDK correctamente.

Antes de cualquier otra cosa de esta lista: confirmar que la implementación tradicional esté completamente apagada/retirada, o van a perder la ventana de homologación por algo que ya tienen resuelto en otra carpeta.

---

## 1. Cómo funciona el proceso (resumen)

1. **Crear cuenta en el Partner Portal de TiendaNube** (`partners.tiendanube.com` / Nuvemshop). No encontramos mención de costo de registro en la documentación pública.
2. **Crear la aplicación** en el portal → obtenés `client_id` / `client_secret` y una URL de instalación de prueba.
3. **Desarrollar** cumpliendo los requisitos técnicos y de diseño (sección 2).
4. **Enviar a homologación** (revisión técnica de TiendaNube).
   - **Revisión asíncrona**: el caso general — se manda todo el material y el equipo de TiendaNube prueba por su cuenta. Este es el camino que les toca (categoría marketing/recomendaciones).
   - **Revisión síncrona**: reservada para apps de datos sensibles (ERP, Pagos, Envíos) — no aplica acá.
5. Si hay observaciones, TiendaNube pide ajustes. **Si no responden en 5 días, o si dicen haber corregido algo y no es así, sacan la app de la cola** y hay que reenviar.
6. Aprobada la homologación → se completa la **ficha de publicación** (ícono, banners, descripción, FAQ, precio) en el Partner Portal.
7. **Publicación** en la tienda de aplicaciones.

Contacto oficial para publicación: **publicacion@tiendanube.com** (español) / publicacao@nuvemshop.com.br (portugués).

---

## 2. Requisitos técnicos obligatorios — checklist contra el código actual

| Requisito | Exigido por TiendaNube | Estado en este repo |
|---|---|---|
| App admin embebida con **Nexo / App Bridge** | Sí, obligatorio para apps nativas | ✅ Ya implementado (`frontend/src/app/NexoClient`, `connect`/`iAmReady` en [App.tsx](frontend/src/app/App.tsx)) |
| **ErrorBoundary** de Nexo | Obligatorio para publicación | ✅ Ya envuelve el Router en [App.tsx:41](frontend/src/app/App.tsx:41) |
| **NubeSDK** para todo lo que se inyecta en el storefront | Obligatorio desde 5/jun/2026, bloqueante desde 30/ago/2026 | ⚠️ Parcial — `nube-sdk-carousel/` cumple, pero `api/public/slider-widget.js` (legacy) sigue en el repo y hay que confirmar que no se sirve más |
| OAuth 2.0 **Authorization Code flow** | Único flow soportado | ✅ Implementado en `api/src/features/auth` |
| Validación de `state` / protección CSRF en el install flow | Buena práctica de seguridad estándar de OAuth | ❌ `install-app.service.ts` no valida ningún parámetro `state` — cualquiera con el `code` interceptado podría completar el intercambio |
| **Ícono de navegación** 16×16px SVG, un solo color, fondo transparente | Obligatorio para apps embebidas | ❌ No encontramos ningún asset de ícono de navegación en `frontend/` |
| **Webhooks LGPD obligatorios**: `store/redact`, `customers/redact`, `customers/data_request` | Obligatorio para toda app pública que maneje datos — sin esto no homologa | ❌ No existe ningún endpoint de webhooks en `api/src/config/routes.ts` — cero implementado |
| Webhook `app/uninstalled` (limpieza al desinstalar) | Buena práctica / requerido para LGPD (borrar credenciales) | ❌ No implementado — hoy las credenciales quedan huérfanas en `db.json` si una tienda desinstala |
| Verificación HMAC (`x-linkedstore-hmac-sha256`) en webhooks entrantes | Obligatorio una vez que haya webhooks | ❌ N/A — no hay webhooks que verificar todavía |
| `User-Agent` con nombre de app + email en llamadas a la API de TiendaNube | Buena práctica exigida en homologación | ✅ Ya seteado en [tiendanube-api.client.ts:9](api/src/config/tiendanube-api.client.ts:9) |
| Paginación al traer volúmenes grandes de datos de la API de TiendaNube | Buena práctica exigida | ⚠️ No lo revisamos a fondo — validar en `ProductController`/`SliderService` antes de enviar |
| Respeto del rate limit (2 req/s por tienda, headers `x-rate-limit-*`) | Buena práctica exigida | ❌ No vimos manejo de esos headers ni backoff en `tiendanube-api.client.ts` |
| Solicitar solo los **scopes** estrictamente necesarios | Piden justificar cada scope, exceso = rechazo | ⚠️ A validar — no encontramos declaración explícita de scopes en el código, revisar configuración en el Partner Portal |
| Backend con **HTTPS válido** y URL de instalación real | Obligatorio — la instalación OAuth requiere un endpoint público | ❌ **`api/` no está deployado en ningún lado hoy** (confirmado en la sesión de debugging anterior) |
| Multi-tenant real: cada tienda ve solo su propia configuración | Implícito — es una app para el marketplace, no para un solo cliente | ⚠️ El modelo de datos ya soporta multi-tienda (`findAllByStore`), pero **`getPublicSliderSettings` y `getPublicBannerSettings` en `slider.controller.ts` llaman `findAll()` en vez de `findAllByStore(store_id)`** → hoy cualquier tienda que pegue a ese endpoint público recibe la configuración de **todas** las tiendas mezcladas, no la suya |

---

## 3. Requisitos de diseño y ficha de publicación

Esto no es código, es contenido/producto — pero bloquea la publicación igual:

- **Ícono de app**: 600×600px, JPEG o PNG (no GIF).
- **Banners promocionales**: 1600×800px, mostrando funcionalidad real. Si publican en más de un país (AR + BR, por ejemplo), los banners son compartidos entre idiomas → el texto tiene que funcionar en español **y** portugués si van a Brasil.
- **Descripción de la ficha**, estructura recomendada por TiendaNube (8 secciones): introducción/propuesta de valor, qué hace, cómo funciona (bullets), lista de features, ventajas de instalarla, precios y planes, pasos de integración, canales de soporte y SLA. Hay un generador con IA (vía ChatGPT) que ofrece TiendaNube para esto.
- **Descripción corta**: máximo 64 caracteres.
- **Documento de FAQ** (obligatorio, con plantilla según categoría — la de ustedes cae en "Marketing/Otros"): info general, planes y precios, instalación, operación, 5 puntos de contacto con canal/horario/SLA de soporte.
- **Video/screencast** demostrando configuración y funcionalidades paso a paso, para el equipo de revisión.
- **Credenciales de prueba** si la app se integra con servicios de terceros (en este caso, BrainDW).

---

## 4. Costos

Fuentes públicas no publican un porcentaje fijo de revenue share para apps de terceros en general (sí lo hacen para Pagos y Envíos, donde mencionan explícitamente un "revenue share agreement"). Lo que sí está confirmado:

- **Publicar en la tienda de apps no tiene costo de listado** que hayamos encontrado documentado.
- Si eligen modelo **pago** (precio único o mensual), **TiendaNube factura en su nombre** a través de su propio sistema de billing y se queda con un porcentaje — el número exacto no está público, hay que pedirlo directo a `publicacion@tiendanube.com` antes de definir precio.
- Si la app queda **gratis**, no hay revenue share (obviamente), pero pueden ofrecer ventas dentro de la app ("in-app sales") con sus propias condiciones.
- Aparte del revenue share de apps, existe un programa distinto — **Partners Program (Agencies)** — con comisiones del 20-30% sobre el valor de los planes de tienda que un partner revende. No es lo mismo que vender su app; no debería aplicarles salvo que además quieran sumarse como agencia revendedora.

**Recomendación**: antes de fijar el modelo de precio en la ficha de publicación, escribirle a publicación@tiendanube.com pidiendo el % de revenue share vigente para apps de la categoría Marketing — así evitan planificar con un número que nadie confirmó.

---

## 5. Lista priorizada de qué falta modificar en la app

### 🔴 Crítico — sin esto no se puede ni empezar a homologar

1. **Deployar `api/` en un hosting real con HTTPS** (Vercel, Railway, VPS propio). Hoy corre solo local — confirmado en la sesión de debugging del carrusel. Esto también resuelve el `VITE_API_BASE_URL` que ya dejamos preparado en `nube-sdk-carousel/src/config/api.ts`.
2. **Retirar/confirmar apagado `api/public/slider-widget.js`** (implementación legacy no-NubeSDK) antes del 30/ago/2026, o la app entera queda bloqueada para instalaciones nuevas.
3. **Implementar los webhooks LGPD obligatorios**: `store/redact`, `customers/redact`, `customers/data_request`, más `app/uninstalled` para limpiar `db.json` cuando una tienda desinstala. Responder 2XX en menos de 3 segundos, verificar HMAC.
4. **Arreglar `getPublicSliderSettings` / `getPublicBannerSettings`** en [slider.controller.ts](api/src/features/slider/slider.controller.ts:578) para usar `findAllByStore(Number(store_id))` en vez de `findAll()` — hoy filtran por `store_id` en la validación de entrada pero no en la consulta real, así que devuelven la config de todas las tiendas mezcladas.

### 🟠 Alto — necesario para pasar homologación con seriedad

5. **Migrar `db.json`/lowdb a una base de datos real.** El propio código lo marca: *"this repository is temporary, please use real database to production mode"* ([UserRepository.ts:9](api/src/repository/UserRepository.ts:9)). Un archivo JSON en disco no escala a múltiples tiendas concurrentes ni sobrevive bien a un deploy serverless (Vercel, por ejemplo, no tiene filesystem persistente entre invocaciones).
6. **Sacar los hardcodes de una sola tienda**: `store_id: 5971871` fijo en `MetricsServiceV2.ts` (impresiones de banner), y el `fetch("http://localhost:3000/...")` a mano en `pageViewMetrics` que ignora `getApiBaseUrl()`. Cualquier tienda que no sea esa va a mandar métricas con el store_id equivocado.
7. **Agregar validación de `state` (CSRF)** en el flujo OAuth (`auth.controller.ts` / `install-app.service.ts`) — hoy se acepta cualquier `code` sin verificar que venga de un intento de instalación iniciado por el propio backend.
8. **Definir y auditar los scopes solicitados** en la config del Partner Portal — pedir solo lo que la app realmente usa (`read_products`, `read_store`, etc., según el README).

### 🟡 Medio — bloquea la ficha de publicación, no el funcionamiento

9. Ícono de navegación 16×16 SVG para el panel admin.
10. Ícono de app (600×600), banners (1600×800, ES+PT si aplica), descripción en 8 secciones, descripción corta ≤64 caracteres.
11. Documento de FAQ con los 5 puntos de contacto y SLA.
12. Video/screencast de configuración para el equipo de revisión + credenciales de prueba de BrainDW.
13. Definir modelo de precio (gratis / único / mensual) — después de confirmar el revenue share con TiendaNube.

### 🟢 Bajo — calidad, no bloquea homologación pero puede afectar el review

14. Revisar paginación en las llamadas a la API de TiendaNube que traen productos en volumen.
15. Manejar los headers `x-rate-limit-limit` / `x-rate-limit-remaining` / `x-rate-limit-reset` con backoff, en vez de pegarle a la API sin control.
16. El error de consola `NubeSDK.ComponentNotSupported: Component "undefined" is not supported` que aparece en cada tick del countdown del banner (detectado en la sesión anterior) — no bloquea el render pero ensucia la consola durante una revisión técnica.

---

## Fuentes

- [App Publishing Guide | DevHub Nuvemshop](https://dev.nuvemshop.com.br/en/docs/homologation/publication)
- [Mandatory requirements | DevHub Nuvemshop](https://dev.nuvemshop.com.br/en/docs/publication/requirements)
- [Best Practices | DevHub Nuvemshop](https://dev.nuvemshop.com.br/en/docs/homologation/guidelines)
- [Publication Guidelines | DevHub Nuvemshop](https://dev.nuvemshop.com.br/en/docs/applications/guidelines)
- [Visión general | DevHub Nuvemshop](https://dev.tiendanube.com/docs/applications/overview)
- [Authentication | DevHub Nuvemshop](https://dev.nuvemshop.com.br/en/docs/applications/authentication)
- [Webhook | Nuvemshop API](https://tiendanube.github.io/api-documentation/resources/webhook)
- [NubeSDK Updates 2026-06-26 · GitHub Discussion #338](https://github.com/TiendaNube/nube-sdk/discussions/338)
- [¿Cómo se calculan las comisiones en el Partners Program - Agencies? - Tiendanube](https://ayuda.tiendanube.com/es_ES/socios-comerciales/como-se-calculan-las-comisiones-en-el-partners-program-agencies-de-tiendanube)
