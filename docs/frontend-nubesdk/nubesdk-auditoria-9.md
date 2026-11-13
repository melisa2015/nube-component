# Auditoría 9 — Seguridad, Privacidad y Protección de Datos (Security & Privacy Audit)

**Fecha:** 2026-11-10  
**Paquete:** `nube-sdk-carousel`  
**Entorno:** Web Worker (sin acceso a DOM)  
**Tecnología:** React 18 + TypeScript 5 + NubeSDK  

---

## Alcance y Metodología

Esta auditoría analiza la seguridad y privacidad del widget NubeSDK Carousel mediante inspección estática de código, revisión de configuraciones, análisis de comunicaciones HTTP y flujos de datos.

**Método de análisis:**
- Análisis de archivos de configuración (.env, vite.config.ts)
- Revisión de clientes HTTP y endpoints
- Análisis de almacenamiento asíncrono
- Evaluación de datos transmitidos a terceros (BrainDW, TiendaNube)
- Revisión de mecanismos de debug mode y mocks

---

## Evaluación General de Seguridad

### Estado General: **CRÍTICO**

El widget presenta múltiples hallazgos de seguridad. El hallazgo más crítico es que **el widget NO es funcional en producción real** debido a la condición de debug.

---

## 1. Exposición de Información Sensible

### Hallazgo SENS-001: Variables de entorno expuestas en bundle

- **Archivo:** `src/config/api.ts:4`
- **Evidencia:** VITE_API_BASE_URL expuesta mediante import.meta.env
- **Impacto:** Información sobre la arquitectura del sistema
- **Prioridad:** P3

### Hallazgo SENS-002: Información sensible en logs de producción

- **Archivo:** `vite.config.ts:26`
- **Evidencia:** `drop_console: false` mantiene console.log en producción
- **Impacto:** IDs de tiendas, GUIDs, información de productos disponible
- **Prioridad:** P2

---

## 2. Seguridad de Comunicaciones HTTP

### Hallazgo HTTP-001: URLs de endpoints sin validación

- **Archivo:** `src/apis/apiClient.ts:32`
- **Problema:** Las URLs se construyen dinámicamente sin validación de origen
- **Impacto:** Posible redirección a servidor malicioso (SSRF)
- **Prioridad:** P1

### Hallazgo HTTP-002: Envío de emails sin consentimiento

- **Archivo:** `src/apis/MetricsServiceV2.ts`, `src/apis/CaptureServiceV2.ts`
- **Evidencia:** Los payloads incluyen campo `email` transmitido a BrainDW
- **Problema:** Emails de clientes se envían sin consentimiento explícito
- **Impacto:** Transmisión de datos personales a terceros
- **Prioridad:** P0

---

## 3. Validación y Sanitización de Datos

### Hallazgo VAL-001: Uso de `any` sin validación

- **Archivo:** `src/types.ts:22`
- **Evidencia:** `categories?: any[];`
- **Impacto:** No se detecta errores de estructura de datos hasta runtime
- **Prioridad:** P2

### Hallazgo VAL-002: URLs de imagen sin validación

- **Archivo:** `src/apis/TrackingBannerService.ts:13-16`
- **Problema:** URLs de imagen provienen del backend y se usan directamente
- **Impacto:** Posible carga de recursos externos maliciosos
- **Prioridad:** P1

---

## 4. Seguridad del Renderizado

### Hallazgo XSS-001: URLs de imagen sin sanitización

- **Archivo:** `src/components/Banner.tsx:86`, `src/components/Card.tsx:128`
- **Evidencia:** URLs de backend usadas directamente en src
- **Impacto:** Posible carga de recursos externos maliciosos
- **Prioridad:** P2

---

## 5. Seguridad del Almacenamiento

### Hallazgo STORE-001: Identificadores persistentes

- **Archivo:** `src/services/AsyncStorageService.ts`
- **Evidencia:** guid, sessionId, lastProducts, cartProducts almacenados
- **Impacto:** Identificadores persistentes para tracking longitudinal
- **Prioridad:** P1

### Hallazgo STORE-002: Falta de mecanismo de borrado

- **Problema:** No hay función para limpiar datos (LGPD)
- **Impacto:** No se puede cumplir con solicitudes de eliminación
- **Prioridad:** P2

---

## 6. Seguridad de Tracking y Privacidad

### Hallazgo TRACK-001: Datos personales en tracking de carrito

- **Archivo:** `src/apis/MetricsServiceV2.ts:6-28`
- **Evidencia:** Eventos incluyen email y datos de productos
- **Impacto:** Transmisión de datos personales sin minimización
- **Prioridad:** P1

### Hallazgo TRACK-002: Email sin consentimiento

- **Archivo:** `src/handlers/handleCartAdd.ts:44-45`
- **Impacto:** Violación de principio de minimización de datos
- **Prioridad:** P1

---

## 7. Seguridad del modo Debug

### Hallazgo DEBUG-001: Widget solo funcional en modo debug [CRÍTICO]

- **Archivo:** `src/main.tsx:77-80`
- **Evidencia:** `if (!(await resolveDebugOverrides(...)).debug) { return; }`
- **Impacto:** **BUG CRÍTICO**: Widget infuncional en producción
- **Prioridad:** P0

### Hallazgo DEBUG-002: Parámetros modificables

- **Archivo:** `src/debug/debugMode.ts`
- **Evidencia:** Parámetros ?vrein_debug=1, ?vrein_mock=1
- **Impacto:** Cualquier usuario puede activar modo debug
- **Prioridad:** P1

---

## 8. Gestión de Errores

### Hallazgo ERR-001: Información sensible en errores HTTP

- **Archivo:** `src/apis/apiClient.ts:49`
- **Evidencia:** Error incluye cuerpo de respuesta
- **Impacto:** Información del backend expuesta
- **Prioridad:** P2

---

## Hallazgos Clasificados por Prioridad

| Prioridad | Cantidad | Descripción |
|-----------|----------|-------------|
| **P0** | 2 | Widget infuncional en producción, Envío de email sin consentimiento |
| **P1** | 7 | Validación, Tracking, Modo debug, Almacenamiento |
| **P2** | 6 | XSS, Logs, URL validation |
| **P3** | 2 | Variables de entorno |

---

## Conclusión

**Estado crítico de seguridad:**
1. Widget NO funciona en producción sin ?vrein_debug=1
2. Datos personales se envían sin consentimiento
3. Falta validación de datos externos
4. Logs de depuración en producción

*Fin del informe*
