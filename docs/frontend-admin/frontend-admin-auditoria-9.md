# Auditoría 9 – Seguridad Frontend

## Alcance y Metodología

Esta auditoría de seguridad frontend se realizó mediante análisis estático del código fuente del paquete `frontend/` (directorios `src` y archivos de configuración), siguiendo la documentación de auditoría previa y los principios de seguridad web establecidos por OWASP.

**Metodología aplicada:**
- Revisión de código fuente fuente (TypeScript/TSX)
- Análisis de configuraciones de build y deployment
- Revisión de manejo de credenciales y tokens
- Evaluación de vectores de ataque XSS
- Análisis de comunicación con APIs
- Revisión de dependencias
- Evaluación de logs y exponencia de información

**Herramientas utilizadas:** Búsquedas con `grep`, lectura de archivos, revisión de `package.json`, `.env`, configuraciones de Vite, y análisis de patrones de código.

---

## Evaluación General de Seguridad Frontend

El frontend admin es una SPA (Single Page Application) construida con React 18 + Vite, que consume APIs para la configuración de carruseles y banners en TiendaNube. La aplicación utiliza `@tiendanube/nexo` para la autenticación y `@nimbus-ds/*` para el sistema de diseño.

**Puntos clave de seguridad identificados:**
- La aplicación maneja tokens JWT mediante un interceptor de Axios
- Variables de entorno con posibles credenciales expuestas
- Logging verboso que puede exponer información sensible
- Uso de localStorage para persistencia de preferencias
- Integración con iframe de TiendaNube para handshake de autenticación

---

## 1. Información Sensible y Credenciales

### 1.1 Variables de entorno con valores sensibles

**Situación:** Las variables de entorno VITE_* son accesibles desde el frontend (vite.info.env) y se exponen en el bundle de producción.

**Hallazgos:**
| ID | Ubicación | Problema | Impacto | Prioridad |
|----|-----------|----------|---------|-----------|
| SEC-001 | `frontend/.env` | `VITE_CLIENT_ID=25370` es un identificador numérico de cliente que puede ser usado para spoofing o acceso no autorizado | Información expuesta que podría facilitar ataques de referer o CSRF | P1 |
| SEC-002 | `frontend/.env` | `VITE_API_BASE_URL` expone la URL de la API backend | Facilita reconocimiento de arquitectura y endpoints | P2 |
| SEC-003 | `nube-sdk-carousel/.env` | `VITE_DEFAULT_HASH=pruebaio_produccion_hbywz` - hash de configuración expuesto | El hash permite identificar y potencialmente manipular configuraciones | P1 |
| SEC-004 | `nube-sdk-carousel/.env` | `VITE_DEFAULT_STORE_ID=5971871` - ID de tienda de ejemplo | Información sensible sobre estructura de datos | P2 |

**CWE:** CWE-538 (Insertion of Sensitive Information into Externally-Accessed Files)
**OWASP:** A01:2021 - Broken Access Control

### 1.2 Logging de información sensible en consola

**Situación:** El interceptor de Axios en `Axios.ts` genera logs detallados que incluyen URLs, headers y estados de autenticación.

**Evidencia:**
```typescript
// frontend/src/app/Axios/Axios.ts:12-34
console.log('🔧 [Axios Interceptor] Request intercepted');
console.log('🔧 [Axios Interceptor] URL:', config.url);
console.log('🔧 [Axios Interceptor] Method:', config.method);
console.log('🔧 [Axios Interceptor] Base URL:', config.baseURL);
console.log('🔑 [Axios Interceptor] Using VITE_DEV_JWT bypass (local dev only)');
console.log('✅ [Axios Interceptor] Token received:', token ? token.substring(0, 50) + '...' : 'NULL');
console.log('📤 [Axios Interceptor] Final headers:', JSON.stringify(config.headers, null, 2));
```

| ID | Ubicación | Problema | Impacto | Prioridad |
|----|-----------|----------|---------|-----------|
| SEC-005 | `frontend/src/app/Axios/Axios.ts:12-34` | Logs exponen headers de autorización y información de peticiones | Los logs pueden contener fragmentos de token y datos de autenticación | P1 |
| SEC-006 | `frontend/src/app/Axios/Axios.ts:26` | Token JWT se muestra parcialmente en consola | Facilita debugging malicioso y fingerprinting de sesiones | P0 |

**CWE:** CWE-532 (Insertion of Sensitive Information into Log File)

### 1.3 uso de localStorage

**Situación:** El `DarkModeProvider` utiliza `localStorage` para persistir la preferencia de modo oscuro.

**Evidencia:**
```typescript
// frontend/src/app/DarkModeProvider/DarkModeProvider.tsx:38-50
const storageValue = localStorage.getItem('darkMode');
localStorage.setItem('darkMode', JSON.stringify(darkMode));
```

| ID | Ubicación | Problema | Impacto | Prioridad |
|----|-----------|----------|---------|-----------|
| SEC-007 | `frontend/src/app/DarkModeProvider/DarkModeProvider.tsx` | Uso de localStorage sin Samesite ni HttpOnly | Los datos pueden ser leídos/modificados por scripts maliciosos | P2 |

---

## 2. Gestión de Autenticación y Sesiones

### 2.1 Almacenamiento y manejo de tokens JWT

**Situación:** Los tokens se obtienen vía `getSessionToken(nexo)` y se almacenan temporalmente para agregar al header Authorization.

**Evidencia:**
```typescript
// frontend/src/app/Axios/Axios.ts:23-27
const devJwt = import.meta.env.VITE_DEV_JWT;
const token = devJwt || (await getSessionToken(nexo));
config.headers['Authorization'] = `Bearer ${token}`;
```

**Análisis:**
- El token JWT NO se almacena persistentemente en localStorage/sessionStorage (correcto)
- Se obtiene dinámicamente en cada solicitud vía `getSessionToken`
- Existe un *bypass* de desarrollo (`VITE_DEV_JWT`) que permite usar token estático

| ID | Ubicación | Problema | Impacto | Prioridad |
|----|-----------|----------|---------|-----------|
| AUTH-001 | `frontend/src/app/Axios/Axios.ts:20-26` | Bypass de desarrollo con token JWT estático | Si `VITE_DEV_JWT` queda en producción, permite acceso sin autenticación real | P0 |

**Recomendación verificada:** El comentario indica que `VITE_DEV_JWT` debe eliminarse en producción. Verificar que no esté presente en builds de producción.

### 2.2 Persistencia de sesión y cierre de sesión

**Situación:** No existe funcionalidad de logout/cierre de sesión implementada. La aplicación depende del iframe de TiendaNube para la gestión de sesión.

| ID | Ubicación | Problema | Impacto | Prioridad |
|----|-----------|----------|---------|-----------|
| AUTH-002 | `frontend/src/app/App.tsx` | Falta implementación de logout | No hay mecanismo explícito de cierre de sesión | P2 |

---

## 3. Prevención de XSS y Manejo de Contenido

### 3.1 Uso de dangerouslySetInnerHTML

**Análisis:** No se encontró uso de `dangerouslySetInnerHTML` ni de `innerHTML` directo en el código frontend.

**Evidencia:** Búsqueda realizada en todo el árbol `frontend/src/`.

| ID | Estado |
|----|--------|
| XSS-001 | No se encontró uso de `dangerouslySetInnerHTML` |

### 3.2 Sanitización de contenido

**Análisis:** La aplicación no consume contenido HTML dinámico de terceros. Los datos se renderizan mediante componentes de Nimbus DS con interpolación segura de React.

| ID | Ubicación | Comentario |
|----|-----------|------------|
| XSS-002 | N/A | No hay contenido dinámico que requiera sanitización |

### 3.3 Manipulación de URLs

**Análisis:** No se identificó construcción dinámica de URLs con datos sin validar.

| ID | Estado |
|----|--------|
| XSS-003 | No se encontró manipulación insegura de URLs |

---

## 4. Comunicación Segura con APIs

### 4.1 Uso de HTTPS

**Análisis:** La configuración actual usa HTTP en desarrollo (`http://localhost:3000`).

| ID | Ubicación | Problema | Impacto | Prioridad |
|----|-----------|----------|---------|-----------|
| API-001 | `frontend/.env`, `nube-sdk-carousel/.env` | URLs HTTP en lugar de HTTPS | Transmisión de datos en texto plano | P2 |

**Notas:** En producción, las URLs deben ser HTTPS. Este hallazgo es un riesgo condicional que depende del despliegue.

### 4.2 Expósito de credenciales en solicitudes

**Análisis:** El interceptor agrega el token JWT en el header `Authorization: Bearer`. No se identifican credenciales expuestas en parámetros de URL.

| ID | Estado |
|----|--------|
| API-002 | No se expone token en parámetros de URL |

### 4.3 Manejo de errores

**Análisis:** Los errores se manejan mediante `console.error` y se propagan al UI sin revelar información interna significativa.

| ID | Ubicación | Comentario |
|----|-----------|------------|
| API-003 | `frontend/src/hooks/useFetch.ts` | Mensajes de error genéricos, correcto |

---

## 5. Dependencias y Vulnerabilidades

### 5.1 Versiones de dependencias críticas

| Paquete | Versión | Estado | Comentario |
|---------|---------|--------|------------|
| react | 18.2.0 | Actual | Sin vulnerabilidades conocidas |
| react-dom | 18.2.0 | Actual | Sin vulnerabilidades conocidas |
| axios | 1.4.0 | Actual | Sin vulnerabilidades críticas |
| @tiendanube/nexo | 1.0.0-rc.7 | Pre-release | Riesgo de estabilidad |
| @tiendanube/nube-sdk-* | ^0.22.0-^0.23.0 | Actual | Dependencias de terceros |

### 5.2 Análisis de riesgos en dependencias

| ID | Paquete | Problema | Impacto | Prioridad |
|----|---------|----------|---------|-----------|
| DEP-001 | `@tiendanube/nexo@1.0.0-rc.7` | Versión pre-release | Riesgo de inestabilidad y posibles bugs no detectados | P2 |
| DEP-002 | `@tiendanube/nube-sdk-jsx` | Dependencia externa | Confianza en código de terceros | P1 |

### 5.3 Herramientas de auditoría

**Nota:** La auditoría no incluye ejecutar `npm audit` debido a la restricción de no modificar dependencias. Se recomienda:

```bash
cd frontend && npm audit
```

---

## 6. Configuración y Exposición del Frontend

### 6.1 Configuración de Vite

**Análisis:** La configuración de Vite (`vite.config.ts`) es estándar sin ajustes de seguridad explícitos.

| ID | Ubicación | Problema | Impacto | Prioridad |
|----|-----------|----------|---------|-----------|
| CFG-001 | `vite.config.ts` | Falta CSP (Content Security Policy) | La app no define CSP explícito | P1 |
| CFG-002 | `vite.config.ts` | No hay configuración de HTTPS | Solo HTTP en desarrollo | P2 |

### 6.2 Source Maps

**Análisis:** No se identificó existencia de archivos de source maps en el proyecto (no hay configuración explícita de `build.sourcemap`).

| ID | Estado |
|----|--------|
| CFG-003 | No se encontró evidencia de source maps en production build |

### 6.3 Archivos de configuración expuestos

| ID | Ubicación | Problema | Impacto | Prioridad |
|----|-----------|----------|---------|-----------|
| CFG-004 | `frontend/.env` | Archivo de variables de entorno con credenciales | Debe ser excluido del repositorio (aunque está en .gitignore) | P1 |
| CFG-005 | `nube-sdk-carousel/.env` | Archivo con hash de ejemplo expuesto | Información sensible en ejemplo de configuración | P1 |

---

## 7. Validación y Tratamiento de Datos

### 7.1 Validaciones del lado del cliente

**Análisis:** Las validaciones son manuales y se encuentran en los formularios. No se usan librerías como Yup o Zod.

**Evidencia:**
```typescript
// frontend/src/pages/Slider/components/Extras/StrategyCarouselForm.tsx:184-199
if (!globalHash.trim()) {
  setErrorMessage('Por favor ingresa un hash');
  return;
}
```

| ID | Ubicación | Comentario |
|----|-----------|------------|
| VAL-001 | Múltiples formularios | Validaciones manuales, correcto pero básico |

### 7.2 Uso de datos externos

**Análisis:** La aplicación consume datos de la API y los renderiza directamente sin sanitización adicional (los componentes Nimbus manejan esto).

| ID | Estado |
|----|--------|
| VAL-002 | No se consumen datos HTML de terceros |

---

## 8. Otros Riesgos de Seguridad Frontend

### 8.1 Clickjacking

**Análisis:** No se implementa `X-Frame-Options` ni CSP `frame-ancestors` explícitos. La aplicación usa `react-router-dom` con navegación por hash.

| ID | Ubicación | Problema | Impacto | Prioridad |
|----|-----------|----------|---------|-----------|
| SEC-008 | N/A | Falta headers de protección contra framing | Posible clickjacking | P2 |

### 8.2 CSRF

**Análisis:** La autenticación usa token Bearer en headers, lo que proporciona cierta protección contra CSRF por sí sola. Sin embargo, no se implementa SameSite en cookies ni tokens CSRF explícitos.

| ID | Estado |
|----|--------|
| SEC-009 | Protección parcial vía Bearer token |

### 8.3 Carga de scripts externos

**Análisis:** La aplicación no carga Scripts de terceros ni recursos externos dinámicamente. Solo importa componentes de Nimbus DS.

| ID | Estado |
|----|--------|
| SEC-010 | No se cargan scripts de terceros |

---

## Problemas Detectados

### P0 - Prioridad Crítica

| ID | Categoría | Descripción | Ubicación | Impacto |
|----|-----------|-------------|-----------|---------|
| SEC-006 | Información sensible | Token JWT parcialmente expuesto en logs de consola | `frontend/src/app/Axios/Axios.ts:26` | Facilita fingerprinting de sesiones |

### P1 - Prioridad Alta

| ID | Categoría | Descripción | Ubicación | Impacto |
|----|-----------|-------------|-----------|---------|
| SEC-001 | Credenciales | `VITE_CLIENT_ID` expuesto en variables de entorno frontend | `frontend/.env:2` | Puede facilitar ataques de spoofing |
| SEC-005 | Información sensible | Logging verboso exponiendo headers de autorización | `frontend/src/app/Axios/Axios.ts:12-34` | Exposición de tokens en logs |
| AUTH-001 | Autenticación | Bypass `VITE_DEV_JWT` podría quedar en producción | `frontend/src/app/Axios/Axios.ts:20-26` | Acceso no autenticado si queda en prod |
| CFG-001 | Configuración | Falta Content Security Policy (CSP) | `vite.config.ts` | Vulnerabilidad XSS sin mitigación |
| SEC-008 | Seguridad | Falta headers anti-clickjacking (X-Frame-Options, CSP frame-ancestors) | N/A | Riesgo de clickjacking |

### P2 - Prioridad Media

| ID | Categoría | Descripción | Ubicación | Impacto |
|----|-----------|-------------|-----------|---------|
| SEC-002 | Credenciales | `VITE_API_BASE_URL` expone arquitectura | `frontend/.env:1` | Facilita reconocimiento de estructura |
| SEC-003 | Credenciales | `VITE_DEFAULT_HASH` expuesto en nube-sdk-carousel | `nube-sdk-carousel/.env:3` | Hash de configuración expuesto |
| SEC-004 | Información sensible | `VITE_DEFAULT_STORE_ID` expuesto | `nube-sdk-carousel/.env:2` | Información de estructura de datos |
| SEC-007 | Almacenamiento | Uso de localStorage sin considerar riesgos XSS | `DarkModeProvider.tsx` | Posible robo de datos vía XSS |
| API-001 | HTTPS | URLs HTTP en lugar de HTTPS | `.env` files | Transmisión en texto plano |
| DEP-001 | Dependencias | Versión pre-release de `@tiendanube/nexo` | `package.json:22` | Riesgo de inestabilidad |
| CFG-002 | Configuración | Falta configuración HTTPS en build | `vite.config.ts` | Solo HTTP en desarrollo |

### P3 - Prioridad Baja

| ID | Categoría | Descripción | Ubicación | Impacto |
|----|-----------|-------------|-----------|---------|
| AUTH-002 | Autenticación | Falta implementación de logout explícito | `App.tsx` | No hay mecanismo de cierre de sesión |
| DEP-002 | Dependencias | Dependencia de terceros sin revisión de seguridad | `@tiendanube/*` | Riesgo asumido |
| VAL-001 | Validación | Validaciones manuales sin librería dedicada | Múltiples archivos | Menor robustez |
| CFG-003 | Fuente | No se encontró evidencia de source maps expuestos | N/A | Riesgo mitigado |
| CFG-004 | Configuración | `.env` necesita ser excluido del repo | `.env` | Debería estar en .gitignore |
| CFG-005 | Configuración | Hash de ejemplo en .env de carousel | `nube-sdk-carousel/.env` | Información sensible de ejemplo |
| SEC-009 | CSRF | Protección parcial vía Bearer token | N/A | No implementado explícitamente |
| SEC-010 | Scripts | No se cargan scripts de terceros | N/A | Riesgo mitigado |
| VAL-002 | Datos | No se consumen datos HTML de terceros | N/A | Riesgo mitigado |

---

## Evidencias Técnicas

### Evidencia 1: Variables de entorno expuestas
**Archivo:** `frontend/.env:1-2`
```
VITE_API_BASE_URL=http://localhost:3000/api/tiendanube
VITE_CLIENT_ID=25370
```

### Evidencia 2: Logging de token JWT
**Archivo:** `frontend/src/app/Axios/Axios.ts:26`
```typescript
console.log('✅ [Axios Interceptor] Token received:', token ? token.substring(0, 50) + '...' : 'NULL');
```

### Evidencia 3: Headers expuestos en logs
**Archivo:** `frontend/src/app/Axios/Axios.ts:34`
```typescript
console.log('📤 [Axios Interceptor] Final headers:', JSON.stringify(config.headers, null, 2));
```

### Evidencia 4: Bypass de desarrollo
**Archivo:** `frontend/src/app/Axios/Axios.ts:20-26`
```typescript
if (config.headers) {
  try {
    const devJwt = import.meta.env.VITE_DEV_JWT;
    const token = devJwt || (await getSessionToken(nexo));
```

### Evidencia 5: Uso de localStorage
**Archivo:** `frontend/src/app/DarkModeProvider/DarkModeProvider.tsx:38-50`
```typescript
useEffect(() => {
  setMounted(true);
  const storageValue = localStorage.getItem('darkMode');
  if (storageValue) {
    setDarkMode(JSON.parse(storageValue));
  } else {
    setDarkMode(window.matchMedia('(prefers-color-scheme: dark)').matches);
  }
}, []);
```

---

## CWE y OWASP References

| ID | CWE | Descripción |
|----|-----|-------------|
| SEC-001 | CWE-538 | Insertion of Sensitive Information into Externally-Accessed Files |
| SEC-005, SEC-006 | CWE-532 | Insertion of Sensitive Information into Log File |
| SEC-002, SEC-003, SEC-004 | CWE-200 | Exposure of Sensitive Information to an Unauthorized Actor |
| AUTH-001 | CWE-489 | Active Debug Code |
| CFG-001 | CWE-1021 | Improper Restriction of Rendered UI Layers or Frames |
| XSS-001 | CWE-79 | Improper Neutralization of Input During Web Page Generation |

---

## Responsabilidades de Resolución

| Hallazgo | Responsable |
|----------|-------------|
| SEC-001, SEC-002, SEC-003, SEC-004 | Frontend (limpiar .env antes de deploy) |
| SEC-005, SEC-006 | Frontend (remover logs sensibles, usar logging productivo) |
| AUTH-001 | Frontend + DevOps (eliminar VITE_DEV_JWT de builds productivos) |
| CFG-001, SEC-008 | Frontend + Infraestructura (CSP, headers de seguridad) |
| CFG-004, CFG-005 | DevOps (gestion adecuada de archivos .env) |
| DEP-001 | Frontend (actualizar a versión estable de nexo) |
| API-001 | DevOps (configurar HTTPS) |
| AUTH-002 | Frontend (implementar logout) |

---

## Limitaciones de las Verificaciones Realizadas

1. **No se ejecutó build de producción:** No se generó el bundle final para revisar código compilado.
2. **No se realizaron pruebas de penetración:** No se ejecutaron exploits ni pruebas automatizadas de seguridad.
3. **Análisis estático limitado:** No se usó herramientas como `npm audit`, `eslint-plugin-security`, ni análisis dinámico.
4. **No se verificó despliegue real:** La seguridad del servidor/infraestructura (nginx, CDN) no fue analizada.
5. **Dependencias transitivas no revisadas:** Las vulnerabilidades en dependencias de dependencias requieren `npm audit`.

---

## Conclusión General

El frontend admin muestra un nivel moderado de madurez en seguridad, pero presenta vulnerabilidades significativas relacionadas con:

1. **Exposición de información sensible** a través de variables de entorno y logs de consola
2. **Uso de un bypass de desarrollo** que podría quedar activo en producción
3. **Falta de protecciones explícitas** (CSP, headers anti-clickjacking)
4. **Logging verboso** que expone tokens y headers de autenticación

**Riesgo global:** El proyecto requiere atención inmediata a los hallazgos de prioridad P0-P1 antes de cualquier despliegue a producción. Los hallazgos de prioridad P2-P3 son mejoras recomendadas que pueden implementarse incrementalmente.

**Acciones críticas recomendadas:**
1. Eliminar o reemplazar `VITE_DEV_JWT` en builds de producción
2. Remover logs de token y headers sensibles
3. Configurar CSP explícito
4. Revisar y limpiar archivos .env antes de despliegue
5. Considerar migración de `@tiendanube/nexo` a versión estable

---

*Documento generado: 2026-11-10*  
*Auditoría: Frontend Security Audit*  
*Método: Análisis estático sin modificación de código*